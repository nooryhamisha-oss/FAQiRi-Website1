import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const seed = JSON.parse(await readFile(path.join(root, "src/shop/seed.json"), "utf8"));
const projectUrl = String(process.env.SUPABASE_URL || "").replace(/\/$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!projectUrl || !serviceKey) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the server-side environment first.");
  process.exit(1);
}

const categories = [
  ["electronics", "Electronics & Appliances", "headphones"],
  ["care", "Care, Medical & Sports", "heart"],
  ["decor", "Decorative Products", "vase"],
  ["beauty", "Beauty & Hygiene", "bottle"],
  ["home", "Home & Miscellaneous", "pot"],
].map(([id, name_en, icon], sort_order) => ({
  id, name_en, name_fa: null, slug: id, icon, sort_order, active: true,
  translation_review_required: true,
}));

const isMojibake = (value) => typeof value === "string" && /(?:Ã.|Â.|Ø.|Ù.|Û.|Ð.|â€|â—|�)/.test(value);
const products = seed.products.map((product) => {
  const title = product.name?.en || `Product ${product.id}`;
  const slug = `${title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product"}-${product.id}`;
  const descEn = product.desc?.en || "";
  const descFa = product.desc?.fa || "";
  const nameFa = product.name?.fa || "";
  const priceTypeFa = product.note?.fa || "";
  return {
    legacy_id: Number(product.id), slug, category_id: product.cat,
    name_en: title, name_fa: nameFa || null,
    short_description_en: descEn.split(/\r?\n/)[0], short_description_fa: descFa.split(/\r?\n/)[0] || null,
    description_en: descEn, description_fa: descFa || null,
    specifications: {}, price: Number(product.price), old_price: product.old == null ? null : Number(product.old),
    price_type_en: product.note?.en || "", price_type_fa: priceTypeFa || null,
    minimum_quantity: Math.max(1, Number(product.minQty || 1)),
    package_deals: product.deal ? [product.deal] : [], images: Array.isArray(product.images) ? product.images : [],
    variants: [], in_stock: Boolean(product.inStock), rating: Number(product.rating || 0),
    reviews: Number(product.reviews || 0), badge: product.badge || "", featured: false,
    status: "active", sort_order: Number(product.id),
    translation_review_required: [nameFa, descFa, priceTypeFa].some(isMojibake),
  };
});

async function upsert(table, conflict, rows) {
  const response = await fetch(`${projectUrl}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflict)}`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!response.ok) throw new Error(`${table}_upsert_failed_${response.status}`);
}

try {
  await upsert("categories", "id", categories);
  await upsert("products", "legacy_id", products);
  await upsert("store_settings", "id", [{
    id: 1,
    whatsapp: seed.settings?.whatsapp || "",
    hero_image: seed.settings?.heroImage || "",
    currency: "AFN",
    accepting_orders: true,
    contact_email: "",
    contact_phone: "",
    public_settings: {},
  }]);
  console.log(`Imported ${products.length} catalog rows while preserving legacy IDs. Dari fields flagged for manual review were kept as-is.`);
} catch (error) {
  console.error(`Catalog import stopped safely: ${error.message}`);
  process.exitCode = 1;
}
