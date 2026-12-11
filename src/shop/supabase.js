import { hasMojibake } from "./localized.js";

const PROJECT_URL = String(import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || "");
const SESSION_KEY = "faqiri-admin-session-v1";
const STORAGE_BUCKET = "product-images";

export const isSupabaseConfigured = Boolean(PROJECT_URL && ANON_KEY);

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function writeSession(value) {
  if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
  else sessionStorage.removeItem(SESSION_KEY);
}

function assertConfigured() {
  if (!isSupabaseConfigured) throw new Error("supabase_not_configured");
}

async function decodeResponse(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body.msg || body.message || body.error_description || body.error || `request_failed_${response.status}`;
    throw new Error(String(message));
  }
  return body;
}

async function refreshSession(session) {
  assertConfigured();
  if (!session?.refresh_token) {
    writeSession(null);
    return null;
  }
  const response = await fetch(`${PROJECT_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  const result = await decodeResponse(response);
  const next = { ...result, expires_at: Math.floor(Date.now() / 1000) + Number(result.expires_in || 3600) };
  writeSession(next);
  return next;
}

async function activeSession() {
  let session = readSession();
  if (!session?.access_token) return null;
  if (Number(session.expires_at || 0) < Math.floor(Date.now() / 1000) + 30) {
    session = await refreshSession(session);
  }
  return session;
}

function isStoreAdmin(session) {
  return session?.user?.app_metadata?.role === "store_admin";
}

async function request(path, { method = "GET", body, headers = {}, admin = false } = {}) {
  assertConfigured();
  const session = admin ? await activeSession() : null;
  if (admin && !isStoreAdmin(session)) throw new Error("admin_session_required");
  const response = await fetch(`${PROJECT_URL}${path}`, {
    method,
    headers: {
      apikey: ANON_KEY,
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      ...(body instanceof FormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
  });
  return decodeResponse(response);
}

export async function signInAdmin(email, password) {
  assertConfigured();
  const response = await fetch(`${PROJECT_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const session = await decodeResponse(response);
  session.expires_at = Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
  if (!isStoreAdmin(session)) {
    await signOut();
    throw new Error("not_store_admin");
  }
  writeSession(session);
  return session;
}

export async function getAdminSession() {
  if (!isSupabaseConfigured) return null;
  try {
    const session = await activeSession();
    return isStoreAdmin(session) ? session : null;
  } catch {
    writeSession(null);
    return null;
  }
}

export async function signOut() {
  const session = readSession();
  writeSession(null);
  if (!session?.access_token || !isSupabaseConfigured) return;
  await fetch(`${PROJECT_URL}/auth/v1/logout`, {
    method: "POST",
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${session.access_token}` },
  }).catch(() => {});
}

function mapProduct(row) {
  const deal = Array.isArray(row.package_deals) ? row.package_deals[0] || null : row.package_deals;
  return {
    id: row.legacy_id ?? row.id,
    dbId: row.id,
    legacyId: row.legacy_id,
    slug: row.slug,
    cat: row.category_id,
    name: { en: row.name_en, fa: row.name_fa || "" },
    shortDescription: { en: row.short_description_en || "", fa: row.short_description_fa || "" },
    desc: { en: row.description_en || "", fa: row.description_fa || "" },
    specifications: row.specifications || {},
    price: Number(row.price || 0),
    old: row.old_price == null ? null : Number(row.old_price),
    note: { en: row.price_type_en || "", fa: row.price_type_fa || "" },
    minQty: Number(row.minimum_quantity || 1),
    deal,
    images: Array.isArray(row.images) ? row.images : [],
    variants: Array.isArray(row.variants) ? row.variants : [],
    inStock: Boolean(row.in_stock),
    rating: Number(row.rating || 0),
    reviews: Number(row.reviews || 0),
    badge: row.badge || "",
    featured: Boolean(row.featured),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    translationReviewRequired: Boolean(row.translation_review_required),
  };
}

export async function fetchPublicCatalog() {
  const [rows, categoryRows, settingRows] = await Promise.all([
    request("/rest/v1/products?select=*&status=eq.active&order=sort_order.asc,created_at.desc"),
    request("/rest/v1/categories?select=id,name_en,name_fa,icon,sort_order&active=eq.true&order=sort_order.asc"),
    request("/rest/v1/store_settings?select=whatsapp,hero_image,currency,accepting_orders,contact_email,contact_phone&id=eq.1&limit=1"),
  ]);
  const settings = settingRows[0] || {};
  return {
    products: rows.map(mapProduct),
    categories: categoryRows,
    settings: {
      whatsapp: settings.whatsapp || "",
      heroImage: settings.hero_image || "",
      currency: settings.currency || "AFN",
      acceptingOrders: settings.accepting_orders !== false,
      contactEmail: settings.contact_email || "",
      contactPhone: settings.contact_phone || "",
    },
  };
}

export async function fetchAdminCatalog() {
  const [rows, categoryRows, settingRows] = await Promise.all([
    request("/rest/v1/products?select=*&order=sort_order.asc,created_at.desc", { admin: true }),
    request("/rest/v1/categories?select=*&order=sort_order.asc", { admin: true }),
    request("/rest/v1/store_settings?select=*&id=eq.1&limit=1", { admin: true }),
  ]);
  return { products: rows.map(mapProduct), categories: categoryRows, settings: settingRows[0] || {} };
}

export async function saveProduct(product) {
  const deal = product.dealQty && product.dealPrice ? [{ qty: Number(product.dealQty), price: Number(product.dealPrice) }] : [];
  const row = {
    slug: product.slug.trim(), category_id: product.category_id,
    name_en: product.name_en.trim(), name_fa: product.name_fa || null,
    short_description_en: product.short_description_en || "", short_description_fa: product.short_description_fa || null,
    description_en: product.description_en || "", description_fa: product.description_fa || null,
    specifications: product.specifications || {}, price: Number(product.price), old_price: product.old_price ? Number(product.old_price) : null,
    price_type_en: product.price_type_en || "", price_type_fa: product.price_type_fa || null,
    minimum_quantity: Math.max(1, Number(product.minimum_quantity || 1)), package_deals: deal,
    images: product.images || [], variants: product.variants || [], in_stock: Boolean(product.in_stock),
    rating: Number(product.rating || 0), reviews: Number(product.reviews || 0), badge: product.badge || "",
    featured: Boolean(product.featured), status: product.status || "active", sort_order: Number(product.sort_order || 0),
    translation_review_required: [product.name_fa, product.short_description_fa, product.description_fa, product.price_type_fa].some(hasMojibake),
  };
  if (product.dbId) {
    return request(`/rest/v1/products?id=eq.${encodeURIComponent(product.dbId)}`, {
      method: "PATCH", body: row, admin: true, headers: { Prefer: "return=representation" },
    }).then((rows) => mapProduct(rows[0]));
  }
  if (product.legacy_id) row.legacy_id = Number(product.legacy_id);
  return request("/rest/v1/products", {
    method: "POST", body: row, admin: true, headers: { Prefer: "return=representation" },
  }).then((rows) => mapProduct(rows[0]));
}

export async function setProductStatus(product, status) {
  return request(`/rest/v1/products?id=eq.${encodeURIComponent(product.dbId)}`, {
    method: "PATCH", body: { status }, admin: true, headers: { Prefer: "return=representation" },
  });
}

export async function deleteProduct(product) {
  return request(`/rest/v1/products?id=eq.${encodeURIComponent(product.dbId)}`, { method: "DELETE", admin: true });
}

export async function saveCategory(category) {
  const row = { ...category, id: category.id.trim(), slug: category.slug.trim() };
  if (category.originalId) {
    const { originalId, ...updates } = row;
    return request(`/rest/v1/categories?id=eq.${encodeURIComponent(originalId)}`, { method: "PATCH", body: updates, admin: true });
  }
  return request("/rest/v1/categories", { method: "POST", body: row, admin: true, headers: { Prefer: "resolution=merge-duplicates,return=representation" } });
}

export async function saveStoreSettings(settings) {
  const body = {
    id: 1, whatsapp: settings.whatsapp.trim(), contact_email: settings.contact_email.trim(),
    contact_phone: settings.contact_phone.trim(), hero_image: settings.hero_image.trim(),
    currency: settings.currency.trim() || "AFN", accepting_orders: Boolean(settings.accepting_orders),
    public_settings: settings.public_settings || {},
  };
  return request("/rest/v1/store_settings?on_conflict=id", {
    method: "POST", body, admin: true, headers: { Prefer: "resolution=merge-duplicates,return=representation" },
  });
}

export async function uploadProductImage(file, productKey) {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  if (!allowed.has(file.type) || file.size > 5 * 1024 * 1024) throw new Error("invalid_image");
  const safeExtension = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `products/${String(productKey || "new").replace(/[^a-zA-Z0-9_-]/g, "_")}/${crypto.randomUUID()}.${safeExtension}`;
  const session = await activeSession();
  if (!isStoreAdmin(session)) throw new Error("admin_session_required");
  const response = await fetch(`${PROJECT_URL}/storage/v1/object/${STORAGE_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": file.type, "x-upsert": "false" },
    body: file,
  });
  await decodeResponse(response);
  return { path, url: `${PROJECT_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`, alt: "" };
}

export async function removeProductImage(path) {
  return request(`/storage/v1/object/${STORAGE_BUCKET}`, { method: "DELETE", body: { prefixes: [path] }, admin: true });
}

export function mapSeedProduct(product) {
  return {
    ...product,
    shortDescription: { en: (product.desc?.en || "").split("\n")[0], fa: (product.desc?.fa || "").split("\n")[0] },
    translationReviewRequired: [product.name?.fa, product.desc?.fa, product.note?.fa].some(hasMojibake),
  };
}
