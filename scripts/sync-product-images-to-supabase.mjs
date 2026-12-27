import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const bucketName = "faqiri-product-images";
const applyChanges = process.argv.includes("--apply");

function readDotEnv(text) {
  const values = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return values;
}

function parseImageManifest(sql) {
  return sql.split(/\r?\n/).flatMap((line) => {
    if (!line.startsWith("select p.id,")) return [];
    const match = line.match(/^select p[.]id,'([^']*)','([^']*)','([a-f0-9]{64})'/);
    if (!match) throw new Error("An image seed row could not be parsed safely.");
    return [{ storagePath: match[1], sourcePath: match[2], sha256: match[3] }];
  });
}

function safeLocalPath(sourcePath) {
  let decoded;
  try {
    decoded = decodeURIComponent(sourcePath);
  } catch {
    throw new Error(`Invalid URL encoding in source_path: ${sourcePath}`);
  }
  if (!decoded.startsWith("/images/products/")) {
    throw new Error(`Image source is outside public/images/products: ${sourcePath}`);
  }
  const fullPath = path.resolve(root, "public", `.${decoded}`);
  const productsRoot = path.resolve(root, "public/images/products") + path.sep;
  if (!fullPath.startsWith(productsRoot)) throw new Error("An image path escapes public/images/products.");
  return fullPath;
}

function hash(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function contentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };
  if (!types[extension]) throw new Error(`Unsupported image type: ${extension}`);
  return types[extension];
}

async function main() {
  if (process.argv.includes("--help")) {
    console.log("Usage: node scripts/sync-product-images-to-supabase.mjs [--apply]");
    console.log("Without --apply, validates local files and reports the remote plan without changing Storage or database rows.");
    console.log("--apply uploads only missing objects with upsert disabled, then marks matching image rows ready.");
    return;
  }

  const dotenv = readDotEnv(await readFile(path.join(root, ".env"), "utf8").catch(() => ""));
  const projectUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || dotenv.SUPABASE_URL || dotenv.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || dotenv.SUPABASE_SERVICE_ROLE_KEY;
  if (!projectUrl || !serviceRoleKey) {
    throw new Error("Set SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY privately in the local server environment before running this check.");
  }

  const sql = await readFile(path.join(root, "supabase/manual-setup/007_import_42_verified_products.sql"), "utf8");
  const manifest = parseImageManifest(sql);
  if (manifest.length !== 56 || new Set(manifest.map((item) => item.storagePath)).size !== manifest.length) {
    throw new Error(`Expected 56 unique image rows; found ${manifest.length}. No changes made.`);
  }

  const localFiles = new Map();
  for (const item of manifest) {
    const filePath = safeLocalPath(item.sourcePath);
    const bytes = await readFile(filePath);
    if (hash(bytes) !== item.sha256) throw new Error(`Local SHA-256 mismatch for ${item.sourcePath}. No changes made.`);
    localFiles.set(item.storagePath, { bytes, filePath, item });
  }

  const client = createClient(projectUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const expectedPaths = manifest.map((item) => item.storagePath);
  const { data: rows, error: rowsError } = await client
    .from("faqiri_product_images")
    .select("id,storage_path,source_path,source_sha256,upload_state")
    .in("storage_path", expectedPaths);
  if (rowsError) throw new Error(`Image row verification failed: ${rowsError.message}`);
  if (!Array.isArray(rows) || rows.length !== manifest.length) {
    throw new Error(`Database returned ${rows?.length || 0} matching image rows; expected 56. No changes made.`);
  }

  const rowByPath = new Map(rows.map((row) => [row.storage_path, row]));
  for (const item of manifest) {
    const row = rowByPath.get(item.storagePath);
    if (!row || row.source_path !== item.sourcePath || row.source_sha256 !== item.sha256) {
      throw new Error(`Database image metadata differs from the verified seed for ${item.storagePath}. No changes made.`);
    }
    if (!new Set(["pending", "ready"]).has(row.upload_state)) {
      throw new Error(`Unexpected upload_state for ${item.storagePath}. No changes made.`);
    }
  }

  const storage = client.storage.from(bucketName);
  const remote = new Map();
  for (const item of manifest) {
    const { data, error } = await storage.download(item.storagePath);
    if (error) {
      const missing = String(error.statusCode || "") === "404" || /not found|NoSuchKey/i.test(error.message || "");
      if (!missing) throw new Error(`Storage check failed for ${item.storagePath}: ${error.message}`);
      remote.set(item.storagePath, "missing");
      continue;
    }
    const remoteHash = hash(Buffer.from(await data.arrayBuffer()));
    if (remoteHash !== item.sha256) {
      throw new Error(`An object exists with different content at ${item.storagePath}. It was not overwritten.`);
    }
    remote.set(item.storagePath, "matching");
  }

  const missing = manifest.filter((item) => remote.get(item.storagePath) === "missing");
  const pendingRows = rows.filter((row) => row.upload_state !== "ready");
  console.log(JSON.stringify({
    mode: applyChanges ? "apply" : "dry-run",
    rowsVerified: rows.length,
    localFilesVerified: localFiles.size,
    remoteObjectsAlreadyMatching: manifest.length - missing.length,
    remoteObjectsToUpload: missing.length,
    imageRowsToMarkReady: pendingRows.length,
    storagePathsToUpload: missing.map((item) => item.storagePath),
  }, null, 2));

  if (!applyChanges) return;

  for (const item of missing) {
    const local = localFiles.get(item.storagePath);
    const { error } = await storage.upload(item.storagePath, local.bytes, {
      contentType: contentType(local.filePath),
      upsert: false,
    });
    if (error) throw new Error(`Upload stopped at ${item.storagePath}: ${error.message}. Rerun safely after review.`);
  }

  for (const row of pendingRows) {
    const { data, error } = await client
      .from("faqiri_product_images")
      .update({ upload_state: "ready" })
      .eq("id", row.id)
      .eq("storage_path", row.storage_path)
      .eq("source_sha256", row.source_sha256)
      .eq("upload_state", "pending")
      .select("id")
      .maybeSingle();
    if (error) throw new Error(`Storage objects are present, but marking ${row.storage_path} ready failed: ${error.message}. Rerun after review.`);
    if (!data) throw new Error(`Image row ${row.storage_path} changed during sync. Review it before rerunning.`);
  }
  console.log("All verified image objects are present and the matching image rows are ready.");
}

main().catch((error) => {
  console.error(error.message || "Product image sync failed.");
  process.exitCode = 1;
});
