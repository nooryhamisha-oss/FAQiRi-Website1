import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const seedPath = path.join(root, "src", "shop", "seed.json");
const reportPath = path.join(root, "MIGRATION_VERIFICATION_REPORT.md");
const args = new Set(process.argv.slice(2));

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function imagePath(value) {
  const raw = typeof value === "string" ? value : value?.path || value?.url;
  if (!raw) return null;
  try {
    const decoded = decodeURIComponent(raw);
    return decoded.startsWith("/") ? decoded.slice(1) : decoded;
  } catch {
    return null;
  }
}

const seedBytes = await readFile(seedPath);
const seed = JSON.parse(seedBytes.toString("utf8"));
const products = Array.isArray(seed.products) ? seed.products : [];
const ids = products.map((product) => String(product.id));
const categories = new Set(products.map((product) => product.cat).filter(Boolean));
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
const missingFields = products.flatMap((product) => {
  const missing = [];
  if (product.id == null) missing.push("id");
  if (!product.cat) missing.push("category");
  if (!product.name?.en) missing.push("English name");
  if (typeof product.price !== "number" || product.price < 0) missing.push("valid price");
  return missing.length ? [`${product.id ?? "unknown"}: ${missing.join(", ")}`] : [];
});
const slugOwners = new Map();
const slugCollisions = [];
for (const product of products) {
  const slug = String(product.name?.en || "")
    .toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `product-${product.id}`;
  const prior = slugOwners.get(slug);
  if (prior) slugCollisions.push(`${slug}: ${prior}, ${product.id}`);
  else slugOwners.set(slug, String(product.id));
}

const imageResults = [];
for (const product of products) {
  for (const [index, image] of (Array.isArray(product.images) ? product.images : []).entries()) {
    const relative = imagePath(image);
    if (!relative) {
      imageResults.push({ productId: product.id, index, path: "", result: "invalid reference", sha256: "" });
      continue;
    }
    const absolute = path.resolve(root, "public", relative);
    const publicRoot = path.resolve(root, "public") + path.sep;
    if (!absolute.startsWith(publicRoot)) {
      imageResults.push({ productId: product.id, index, path: relative, result: "outside public directory", sha256: "" });
      continue;
    }
    try {
      const bytes = await readFile(absolute);
      imageResults.push({ productId: product.id, index, path: relative, result: "present", sha256: sha256(bytes) });
    } catch {
      imageResults.push({ productId: product.id, index, path: relative, result: "missing", sha256: "" });
    }
  }
}

const missingImages = imageResults.filter((item) => item.result !== "present");
const manifest = {
  generatedAt: new Date().toISOString(),
  source: "src/shop/seed.json",
  sourceSha256: sha256(seedBytes),
  productCount: products.length,
  uniqueProductIds: new Set(ids).size,
  categoryIds: [...categories].sort(),
  imageReferenceCount: imageResults.length,
  verifiedImageCount: imageResults.length - missingImages.length,
  missingOrInvalidImages: missingImages,
  duplicateIds,
  duplicateSlugs: slugCollisions,
  missingFields,
  databaseExecution: "not attempted: no Supabase project configuration or CLI available",
  storageUpload: "not attempted",
};

const markdown = [
  "# Migration Verification Report",
  "",
  `Generated: ${manifest.generatedAt}`,
  "",
  "## Local source preflight",
  "",
  `- Source: \`${manifest.source}\` (SHA-256 \`${manifest.sourceSha256}\`).`,
  `- Products: ${manifest.productCount}; unique product IDs: ${manifest.uniqueProductIds}.`,
  `- Categories represented by seed products: ${manifest.categoryIds.length} (${manifest.categoryIds.map((id) => `\`${id}\``).join(", ")}).`,
  `- Image references: ${manifest.imageReferenceCount}; files present and hashed: ${manifest.verifiedImageCount}.`,
  `- Duplicate product IDs: ${duplicateIds.length}; duplicate generated slugs: ${slugCollisions.length}; required-field issues: ${missingFields.length}.`,
  "- The six CSV-only candidates (IDs 1, 2, 7, 11, 39 and 48) are excluded, as specified in `PRODUCT_DATA_RECONCILIATION.md`.",
  "- Source fields and Dari/Persian text were read without rewriting. Image source paths and order are preserved in the verification data.",
  "",
  "## External verification",
  "",
  "- Supabase project identity and migration history: **not verified**. No Supabase URL/key is configured in this workspace, no `supabase/config.toml` exists, and the Supabase CLI is unavailable.",
  "- Database backup, schema state, applied migration versions and row conflicts: **not verified**.",
  "- Storage bucket, uploaded objects and public image references: **not verified**; no upload was attempted.",
  "- Imported products: **0 verified**. Local seed validation is not evidence of a database import.",
  "",
  "## Exceptions",
  "",
  ...(duplicateIds.length ? duplicateIds.map((id) => `- Duplicate ID: \`${id}\`.`) : ["- No duplicate product IDs found in local seed."]),
  ...(slugCollisions.length ? slugCollisions.map((item) => `- Slug collision: ${item}.`) : ["- No generated English slug collisions found in local seed."]),
  ...(missingFields.length ? missingFields.map((item) => `- Required field: ${item}.`) : ["- No required product fields are missing in local seed."]),
  ...(missingImages.length ? missingImages.map((item) => `- Image for product ${item.productId}, position ${item.index + 1}: ${item.result} (${item.path}).`) : ["- All seed image references resolve to local files."]),
  "",
  "## Image manifest",
  "",
  "| Product ID | Position | Source path | SHA-256 | Result |",
  "|---:|---:|---|---|---|",
  ...imageResults.map((item) => `| ${item.productId} | ${item.index + 1} | \`${item.path}\` | \`${item.sha256}\` | ${item.result} |`),
  "",
  "This report records repository-only checks. It does not authorize or claim a live migration, upload, RLS check, backup, or cutover.",
  "",
].join("\n");

if (args.has("--write-report")) {
  await writeFile(reportPath, markdown, "utf8");
  process.stdout.write(`Wrote ${path.relative(root, reportPath)}\n`);
} else {
  process.stdout.write(markdown);
}

if (duplicateIds.length || slugCollisions.length || missingFields.length || missingImages.length) process.exitCode = 1;
