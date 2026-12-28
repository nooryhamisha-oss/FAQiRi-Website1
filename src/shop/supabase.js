import { hasMojibake } from "./localized.js";
import { productStatusUpdateQuery } from "./productStatusQuery.js";
import { isSupabaseConfigured, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase } from "../lib/supabaseClient.js";
import { recordCatalogDiagnostic } from "./catalogDiagnostics.js";
import { createPublicCatalogRequest } from "./publicCatalogRequest.js";
import { productDuplicateQuery } from "./productDuplicateQuery.js";
import { createCategoryPayload } from "./categoryPayload.js";
import { testCategoryQuery } from "./testCategoryQuery.js";

const PROJECT_URL = SUPABASE_URL;
const ANON_KEY = SUPABASE_PUBLISHABLE_KEY;
const SESSION_KEY = "faqiri-admin-session-v2";
const STORAGE_BUCKET = "faqiri-product-images";
let publicCatalogRequest = null;
export { isSupabaseConfigured, supabase };

const publicUrl = (path) => PROJECT_URL + "/storage/v1/object/public/" + STORAGE_BUCKET + "/" + String(path || "").split("/").map(encodeURIComponent).join("/");
function readSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; } }
function writeSession(value) { if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value)); else sessionStorage.removeItem(SESSION_KEY); }
function assertConfigured() { if (!isSupabaseConfigured) throw new Error("supabase_not_configured"); }
async function decodeResponse(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(String(body.message || body.msg || body.error_description || body.error || "request_failed_" + response.status));
    error.status = response.status;
    error.code = String(body.code || body.error_code || "");
    error.details = String(body.details || "");
    error.hint = String(body.hint || "");
    throw error;
  }
  return body;
}
async function activeSession() {
  assertConfigured();
  let session = readSession();
  if (!session?.access_token) return null;
  if (Number(session.expires_at || 0) < Math.floor(Date.now() / 1000) + 30) {
    if (!session.refresh_token) { writeSession(null); return null; }
    const response = await fetch(PROJECT_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    session = await decodeResponse(response);
    session.expires_at = Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
    writeSession(session);
  }
  return session;
}
async function request(path, options = {}) {
  assertConfigured();
  const session = options.admin ? await activeSession() : null;
  if (options.admin && !session?.access_token) throw new Error("admin_session_required");
  const body = options.body;
  try {
    const response = await fetch(PROJECT_URL + path, {
      method: options.method || "GET",
      headers: {
        apikey: ANON_KEY,
        ...(session?.access_token ? { Authorization: "Bearer " + session.access_token } : {}),
        ...(body !== undefined && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
        ...(body instanceof FormData ? {} : body !== undefined ? {} : {}),
        ...(options.headers || {}),
      },
      ...(body !== undefined ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
    });
    const result = await decodeResponse(response);
    return result;
  } catch (error) {
    error.endpoint = error.endpoint || path;
    throw error;
  }
}
async function hasPermission(permission) {
  return request("/rest/v1/rpc/faqiri_has_permission", { method: "POST", body: { required_permission: permission }, admin: true });
}
async function currentPermission(permission, permissions = {}) {
  return Object.prototype.hasOwnProperty.call(permissions, permission)
    ? permissions[permission] === true
    : await hasPermission(permission) === true;
}
export async function signInAdmin(email, password) {
  assertConfigured();
  const response = await fetch(PROJECT_URL + "/auth/v1/token?grant_type=password", {
    method: "POST", headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const session = await decodeResponse(response);
  session.expires_at = Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
  writeSession(session);
  if (await hasPermission("dashboard.read") !== true) { await signOut(); throw new Error("not_store_admin"); }
  return session;
}
export async function getAdminSession() {
  if (!isSupabaseConfigured) return null;
  try { const session = await activeSession(); return session && await hasPermission("dashboard.read") === true ? session : null; }
  catch { writeSession(null); return null; }
}
export async function getAdminPermissionDiagnostics() {
  const session = await activeSession();
  if (!session?.access_token) throw new Error("admin_session_required");
  if (await hasPermission("dashboard.read") !== true) throw new Error("not_store_admin");
  const names = ["products.manage", "products.images.write", "products.publish"];
  const entries = await Promise.all(names.map(async (name) => [name, await hasPermission(name) === true]));
  return Object.fromEntries(entries);
}
export async function signOut() {
  const session = readSession(); writeSession(null);
  if (session?.access_token && isSupabaseConfigured) await fetch(PROJECT_URL + "/auth/v1/logout", {
    method: "POST", headers: { apikey: ANON_KEY, Authorization: "Bearer " + session.access_token },
  }).catch(() => {});
}
function mapProduct(row) {
  const deal = Array.isArray(row.package_deals) ? row.package_deals[0] || null : row.package_deals;
  const images = Array.isArray(row.images) ? row.images : [];
  const attributes = Array.isArray(row.attributes) ? row.attributes : [];
  const specs = row.specifications && typeof row.specifications === "object" ? row.specifications : null;
  return {
    id: row.legacy_id ?? row.id, dbId: row.id, legacyId: row.legacy_id, slug: row.slug, cat: row.category_id,
    name: { en: row.name_en, fa: row.name_fa || "" },
    shortDescription: { en: row.short_description_en || "", fa: row.short_description_fa || "" },
    desc: { en: row.description_en || "", fa: row.description_fa || "" },
    specifications: specs || Object.fromEntries(attributes.map((item) => [item.attribute_key, item.value_en])),
    price: Number(row.price || 0), old: row.compare_at_price == null ? null : Number(row.compare_at_price),
    note: { en: row.price_note_en || "", fa: row.price_note_fa || "" }, minQty: Number(row.minimum_quantity || 1), deal,
    images: images.map((image) => {
      const ready = image.upload_state === "ready" || (!image.upload_state && Boolean(image.storage_path));
      return { id: image.id, path: image.storage_path, url: ready && image.storage_path ? publicUrl(image.storage_path) : image.source_path, sourcePath: image.source_path, alt: image.alt_text_en || "", source_sha256: image.source_sha256, uploadState: ready ? "ready" : image.upload_state };
    }),
    variants: Array.isArray(row.variants) ? row.variants : [], inStock: Boolean(row.in_stock), rating: Number(row.rating || 0),
    quantityOnHand: row.quantity_on_hand ?? null,
    reviews: Number(row.reviews || 0), badge: row.badge || "", featured: Boolean(row.featured), status: row.status === "published" ? "active" : row.status,
    createdAt: row.created_at, updatedAt: row.updated_at, translationReviewRequired: Boolean(row.translation_review_required),
  };
}
export async function fetchPublicCatalog(cache = {}) {
  assertConfigured();
  const rpcName = "faqiri_public_catalog";
  const endpoint = "/rest/v1/rpc/" + rpcName;
  let responseStatus = null;
  let phase = "rpc";
  try {
    if (!publicCatalogRequest) {
      publicCatalogRequest = createPublicCatalogRequest(rpcName, (name) => supabase.rpc(name), () => { publicCatalogRequest = null; });
    }
    const { data, error, status } = await publicCatalogRequest;
    responseStatus = status || null;
    if (error) {
      const requestError = new Error(error.message || "catalog_request_failed");
      requestError.endpoint = endpoint;
      requestError.status = error.status || error.statusCode || responseStatus;
      requestError.code = error.code || "";
      requestError.details = error.details || "";
      requestError.hint = error.hint || "";
      throw requestError;
    }
    phase = "response_processing";
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      const responseError = new Error("invalid_catalog_response");
      responseError.endpoint = endpoint;
      responseError.code = "invalid_catalog_response";
      responseError.status = responseStatus;
      throw responseError;
    }
    if (!Array.isArray(data.products) || !Array.isArray(data.categories)) {
      const responseError = new Error("invalid_catalog_shape");
      responseError.endpoint = endpoint;
      responseError.code = "invalid_catalog_shape";
      responseError.status = responseStatus;
      responseError.details = "Expected products and categories arrays.";
      throw responseError;
    }
    const catalog = {
      products: data.products.filter((row) => row.status === "published").map(mapProduct),
      categories: data.categories.map((item) => ({ ...item, parent_id: item.parent_id || null })),
      settings: { whatsapp: data.settings?.whatsapp || "", heroImage: data.settings?.hero_image || "", currency: data.settings?.currency || "AFN", acceptingOrders: data.settings?.accepting_orders !== false, contactEmail: data.settings?.contact_email || "", contactPhone: data.settings?.contact_phone || "" },
    };
    recordCatalogDiagnostic({ state: "success", phase, endpoint, httpStatus: responseStatus, supabaseCode: null,
      message: `Received ${catalog.products.length} published products and ${catalog.categories.length} categories.`, details: "",
      cacheStatus: cache.cacheStatus || "unknown", cacheValid: cache.cacheValid === true });
    return catalog;
  } catch (cause) {
    const error = cause instanceof Error ? cause : new Error(String(cause));
    error.endpoint = error.endpoint || endpoint;
    error.status = error.status || responseStatus;
    error.phase = phase;
    recordCatalogDiagnostic({ state: "error", phase: error.phase, endpoint,
      httpStatus: error.status || null, supabaseCode: error.code || null,
      message: error.message || "unknown_error", details: error.details || error.hint || error.stack || "",
      cacheStatus: cache.cacheStatus || "unknown", cacheValid: cache.cacheValid === true });
    throw error;
  }
}
export async function fetchAdminCatalog() {
  const permissionNames = ["products.read", "products.manage", "products.publish", "products.delete", "products.images.write", "products.attributes.write", "categories.manage", "settings.manage", "inventory.read", "inventory.manage", "orders.read", "orders.manage", "roles.manage"];
  const permissionPairs = await Promise.all(permissionNames.map(async (permission) => [permission, await hasPermission(permission)]));
  const permissions = Object.fromEntries(permissionPairs);
  const paths = [
    permissions["products.read"] ? "/rest/v1/faqiri_products?select=*&order=sort_order.asc,created_at.desc" : null,
    permissions["products.read"] || permissions["categories.manage"] ? "/rest/v1/faqiri_categories?select=*&order=sort_order.asc" : null,
    permissions["settings.manage"] ? "/rest/v1/faqiri_store_settings?select=*&id=eq.1&limit=1" : null,
    permissions["products.read"] ? "/rest/v1/faqiri_product_images?select=*&order=sort_order.asc" : null,
    permissions["products.manage"] ? "/rest/v1/faqiri_product_variants?select=*&order=sort_order.asc" : null,
    permissions["products.attributes.write"] ? "/rest/v1/faqiri_product_attributes?select=*&order=sort_order.asc" : null,
    permissions["inventory.read"] ? "/rest/v1/faqiri_inventory?select=*" : null,
    permissions["orders.read"] ? "/rest/v1/faqiri_orders?select=*&order=created_at.desc" : null,
    permissions["orders.read"] ? "/rest/v1/faqiri_order_items?select=*&order=created_at.asc" : null,
  ];
  const results = await Promise.all(paths.map((path) => path ? request(path, { admin: true }) : Promise.resolve([])));
  const [products, categories, settings, images, variants, attributes, inventory, orders, orderItems] = results;
  return {
    products: products.map((row) => {
      const inv = inventory.find((item) => item.product_id === row.id);
      return mapProduct({ ...row, in_stock: inv ? inv.source_availability === "available" : row.source_stock_available, quantity_on_hand: inv?.quantity_on_hand,
        images: images.filter((item) => item.product_id === row.id && item.upload_state !== "failed"),
        variants: variants.filter((item) => item.product_id === row.id).map((item) => ({ id: item.id, sku: item.sku, key: item.variant_key, name: { en: item.label_en, fa: item.label_fa }, price_delta: item.price_delta, values: item.option_values })),
        attributes: attributes.filter((item) => item.product_id === row.id) });
    }),
    categories, settings: settings[0] || {}, orders: orders.map((order) => ({ ...order, items: orderItems.filter((item) => item.order_id === order.id) })),
    permissions,
    adminRoles: permissions["roles.manage"]
      ? await request("/rest/v1/faqiri_user_roles?select=user_id,role_key,granted_at,revoked_at&order=granted_at.desc", { admin: true })
      : null,
  };
}
async function digestFile(file) {
  const bytes = await file.arrayBuffer();
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((value) => value.toString(16).padStart(2, "0")).join("");
}
async function saveChildren(productId, product, permissions = {}, options = {}) {
  const [canManageImages, canManageAttributes, canManageInventory, canManageProduct] = await Promise.all([
    currentPermission("products.images.write", permissions),
    currentPermission("products.attributes.write", permissions),
    currentPermission("inventory.manage", permissions),
    currentPermission("products.manage", permissions),
  ]);

  const hasNewImages = (product.images || []).some((image) => image?.file);
  if (hasNewImages && !canManageImages) throw new Error("product_images_write_forbidden");
  if (canManageImages) {
    const existing = await request("/rest/v1/faqiri_product_images?product_id=eq." + encodeURIComponent(productId) + "&select=*", { admin: true });
    const uploadedPaths = [];
    try {
      const images = [];
      for (const [index, image] of (product.images || []).entries()) {
        if (image.file) options.onImageProgress?.(image, "uploading");
        let uploaded;
        try {
          uploaded = image.file ? await uploadProductImage(image.file, productId) : image;
          if (image.file) options.onImageProgress?.(image, "ready");
        } catch (error) {
          if (image.file) options.onImageProgress?.(image, "failed");
          throw error;
        }
        if (image.file) uploadedPaths.push(uploaded.path);
        const storagePath = uploaded.path || uploaded.storage_path;
        if (!storagePath) continue;
        images.push({
          product_id: productId, storage_path: storagePath,
          source_path: uploaded.sourcePath || uploaded.source_path || storagePath,
          source_sha256: uploaded.source_sha256 || "0".repeat(64),
          alt_text_en: uploaded.alt || uploaded.alt_text_en || "", sort_order: index, is_primary: index === 0,
          upload_state: "ready",
        });
      }
      await request("/rest/v1/faqiri_product_images?product_id=eq." + encodeURIComponent(productId), { method: "DELETE", admin: true });
      if (images.length) await request("/rest/v1/faqiri_product_images", { method: "POST", body: images, admin: true });
      const retained = new Set(images.map((image) => image.storage_path));
      const removedPaths = existing.map((image) => image.storage_path).filter((storagePath) => storagePath && !retained.has(storagePath));
      if (removedPaths.length) await request("/storage/v1/object/" + STORAGE_BUCKET, { method: "DELETE", body: { prefixes: removedPaths }, admin: true });
    } catch (error) {
      try {
        await request("/rest/v1/faqiri_product_images?product_id=eq." + encodeURIComponent(productId), { method: "DELETE", admin: true });
        if (existing.length) await request("/rest/v1/faqiri_product_images", { method: "POST", body: existing, admin: true });
      } catch (restoreError) {
        error.restoreError = restoreError;
      }
      if (uploadedPaths.length) {
        try {
          await request("/storage/v1/object/" + STORAGE_BUCKET, { method: "DELETE", body: { prefixes: uploadedPaths }, admin: true });
        } catch (cleanupError) {
          error.cleanupError = cleanupError;
        }
      }
      throw error;
    }
  }

  if (canManageProduct) {
    await request("/rest/v1/faqiri_product_variants?product_id=eq." + encodeURIComponent(productId), { method: "DELETE", admin: true });
    const variants = Array.isArray(product.variants) ? product.variants : [];
    if (variants.length) await request("/rest/v1/faqiri_product_variants", { method: "POST", admin: true, body: variants.map((item, index) => ({
      product_id: productId, sku: item.sku || null, variant_key: item.key || "variant-" + (index + 1),
      label_en: item.name?.en || item.label_en || "Variant " + (index + 1), label_fa: item.name?.fa || item.label_fa || null,
      option_values: item.values || {}, price_delta: Number(item.price_delta || 0), sort_order: index,
    })) });
  }

  if (canManageAttributes) {
    await request("/rest/v1/faqiri_product_attributes?product_id=eq." + encodeURIComponent(productId), { method: "DELETE", admin: true });
    const attributes = Object.entries(product.specifications || {}).filter(([key, value]) => key && value != null && String(value).trim()).map(([key, value], index) => ({
      product_id: productId, attribute_key: key.toLowerCase().replace(/[^a-z0-9_-]+/g, "_"), label_en: key,
      value_en: String(value), sort_order: index,
    }));
    if (attributes.length) await request("/rest/v1/faqiri_product_attributes", { method: "POST", admin: true, body: attributes });
  }

  if (canManageInventory) {
    const priorInventory = await request("/rest/v1/faqiri_inventory?product_id=eq." + encodeURIComponent(productId) + "&select=id&limit=1", { admin: true });
    const inventory = { product_id: productId, quantity_on_hand: product.quantity_on_hand === "" ? null : Number(product.quantity_on_hand), source_availability: product.in_stock ? "available" : "unavailable", allow_backorder: false };
    if (priorInventory[0]?.id) await request("/rest/v1/faqiri_inventory?id=eq." + encodeURIComponent(priorInventory[0].id), { method: "PATCH", body: inventory, admin: true });
    else await request("/rest/v1/faqiri_inventory", { method: "POST", body: inventory, admin: true });
  }
}
export async function saveProduct(product, permissions = {}, options = {}) {
  if (await hasPermission("products.manage") !== true) throw new Error("product_manage_forbidden");
  const hasNewImages = (product.images || []).some((image) => image?.file);
  if (hasNewImages && await hasPermission("products.images.write") !== true) throw new Error("product_images_write_forbidden");
  const deals = product.dealQty && product.dealPrice ? [{ qty: Number(product.dealQty), price: Number(product.dealPrice) }] : [];
  const requestedStatus = product.status === "active" ? "published" : product.status || "draft";
  if (!product.dbId && requestedStatus === "published" && await hasPermission("products.publish") !== true) {
    throw new Error("product_publish_forbidden");
  }
  const row = {
    slug: product.slug.trim(), category_id: product.category_id, name_en: product.name_en.trim(), name_fa: product.name_fa || null,
    short_description_en: product.short_description_en || "", short_description_fa: product.short_description_fa || null,
    description_en: product.description_en || "", description_fa: product.description_fa || null, price: Number(product.price),
    compare_at_price: product.old_price === "" || product.old_price == null ? null : Number(product.old_price), price_note_en: product.price_type_en || "",
    price_note_fa: product.price_type_fa || null, minimum_quantity: Math.max(1, Number(product.minimum_quantity || 1)),
    package_deals: deals, badge: product.badge || "", featured: Boolean(product.featured),
    status: product.dbId || requestedStatus !== "published" ? requestedStatus : "draft", sort_order: Number(product.sort_order || 0),
    translation_review_required: [product.name_fa, product.short_description_fa, product.description_fa, product.price_type_fa].some(hasMojibake),
  };
  const canManageInventory = await currentPermission("inventory.manage", permissions);
  if (canManageInventory) row.source_stock_available = Boolean(product.in_stock);
  if (product.dbId) {
    const result = await request("/rest/v1/faqiri_products?id=eq." + encodeURIComponent(product.dbId), { method: "PATCH", body: row, admin: true, headers: { Prefer: "return=representation" } });
    if (!result[0]) throw new Error("product_update_not_found");
    await saveChildren(result[0].id, product, permissions, options); return mapProduct(result[0]);
  }
  const duplicate = await request("/rest/v1/faqiri_products?" + productDuplicateQuery(product.name_fa).toString(), { admin: true });
  if (duplicate.length) throw new Error("product_duplicate_name_fa");
  if (product.legacy_id) row.legacy_id = Number(product.legacy_id);
  const result = await request("/rest/v1/faqiri_products", { method: "POST", body: row, admin: true, headers: { Prefer: "return=representation" } });
  if (!result[0]?.id) throw new Error("product_create_response_missing_id");
  product.dbId = result[0].id;
  try {
    await saveChildren(result[0].id, product, permissions, options);
  } catch (error) {
    if (permissions["products.delete"] === true) {
      try {
        await deleteProduct({ dbId: result[0].id });
        product.dbId = "";
      } catch (cleanupError) {
        error.cleanupError = cleanupError;
      }
    }
    throw error;
  }
  if (requestedStatus === "published") {
    const published = await request("/rest/v1/faqiri_products?id=eq." + encodeURIComponent(result[0].id) + "&status=eq.draft", {
      method: "PATCH", body: { status: "published" }, admin: true, headers: { Prefer: "return=representation" },
    });
    if (!published.length) throw new Error("product_publish_conflict");
    return mapProduct(published[0]);
  }
  return mapProduct(result[0]);
}
export async function setProductStatus(product, status) {
  const { nextStatus, query } = productStatusUpdateQuery(product.dbId, status);
  const rows = await request("/rest/v1/faqiri_products?" + query.toString(), {
    method: "PATCH", body: { status: nextStatus }, admin: true, headers: { Prefer: "return=representation" },
  });
  if (!rows[0]) throw new Error("product_status_conflict");
  return rows[0];
}
export async function bulkPublishProducts(productIds) {
  const ids = [...new Set(productIds)];
  if (!ids.length) return { published: 0, failed: 0 };
  if (ids.some((id) => typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) {
    throw new Error("invalid_product_ids");
  }
  if (await hasPermission("products.manage") !== true || await hasPermission("products.publish") !== true) {
    throw new Error("product_publish_forbidden");
  }
  const query = new URLSearchParams({ id: `in.(${ids.join(",")})`, status: "eq.draft" });
  const rows = await request("/rest/v1/faqiri_products?" + query.toString(), {
    method: "PATCH", body: { status: "published" }, admin: true,
    headers: { Prefer: "return=representation" },
  });
  const published = Array.isArray(rows) ? rows.filter((row) => row.status === "published").length : 0;
  return { published, failed: ids.length - published };
}
export async function deleteProduct(product) {
  if (await hasPermission("products.delete") !== true) throw new Error("product_delete_forbidden");
  const rows = await request("/rest/v1/faqiri_product_images?product_id=eq." + encodeURIComponent(product.dbId) + "&select=storage_path", { admin: true });
  const paths = rows.map((item) => item.storage_path).filter(Boolean);
  if (paths.length) await request("/storage/v1/object/" + STORAGE_BUCKET, { method: "DELETE", body: { prefixes: paths }, admin: true });
  await Promise.all([
    request("/rest/v1/faqiri_product_images?product_id=eq." + encodeURIComponent(product.dbId), { method: "DELETE", admin: true }),
    request("/rest/v1/faqiri_product_variants?product_id=eq." + encodeURIComponent(product.dbId), { method: "DELETE", admin: true }),
    request("/rest/v1/faqiri_product_attributes?product_id=eq." + encodeURIComponent(product.dbId), { method: "DELETE", admin: true }),
    request("/rest/v1/faqiri_inventory?product_id=eq." + encodeURIComponent(product.dbId), { method: "DELETE", admin: true }),
  ]);
  const deleted = await request("/rest/v1/faqiri_products?id=eq." + encodeURIComponent(product.dbId), {
    method: "DELETE", admin: true, headers: { Prefer: "return=representation" },
  });
  if (!deleted[0]) throw new Error("product_delete_not_found");
  return deleted[0];
}
export async function saveCategory(category) {
  const { id, row } = createCategoryPayload(category);
  const result = category.originalId
    ? await request("/rest/v1/faqiri_categories?id=eq." + encodeURIComponent(category.originalId), { method: "PATCH", body: row, admin: true, headers: { Prefer: "return=representation" } })
    : await request("/rest/v1/faqiri_categories", { method: "POST", body: row, admin: true, headers: { Prefer: "return=representation" } });
  if (!result[0]) throw new Error(category.originalId ? "category_update_not_found" : "category_create_response_missing");
  return result[0];
}
export async function findTestHandicraftCategories() {
  return request("/rest/v1/faqiri_categories?" + testCategoryQuery().toString(), { admin: true });
}
export async function setCategoryActive(category, active) {
  const updated = await request("/rest/v1/faqiri_categories?id=eq." + encodeURIComponent(category.id), {
    method: "PATCH", body: { active }, admin: true, headers: { Prefer: "return=representation" },
  });
  if (!updated[0]) throw new Error("category_update_not_found");
  return updated[0];
}
export async function grantAdminRole(userId, roleKey) {
  const rows = await request("/rest/v1/faqiri_user_roles", { method: "POST", body: { user_id: userId, role_key: roleKey }, admin: true, headers: { Prefer: "return=representation" } });
  if (!rows[0]?.user_id || rows[0].role_key !== roleKey) throw new Error("admin_role_grant_response_missing");
  return rows[0];
}
export async function revokeAdminRole(userId, roleKey) {
  const rows = await request("/rest/v1/faqiri_user_roles?user_id=eq." + encodeURIComponent(userId) + "&role_key=eq." + encodeURIComponent(roleKey) + "&revoked_at=is.null", {
    method: "PATCH", body: { revoked_at: new Date().toISOString() }, admin: true, headers: { Prefer: "return=representation" },
  });
  if (!rows[0]?.revoked_at) throw new Error("admin_role_revoke_response_missing");
  return rows[0];
}
export async function saveStoreSettings(settings) {
  const body = { id: 1, whatsapp: settings.whatsapp.trim(), contact_email: settings.contact_email.trim(),
    contact_phone: settings.contact_phone.trim(), hero_image: settings.hero_image.trim(), currency: settings.currency.trim() || "AFN",
    accepting_orders: Boolean(settings.accepting_orders), public_settings: settings.public_settings || {} };
  const rows = await request("/rest/v1/faqiri_store_settings?on_conflict=id", { method: "POST", body, admin: true, headers: { Prefer: "resolution=merge-duplicates,return=representation" } });
  if (!rows[0] || rows[0].id !== 1) throw new Error("store_settings_save_response_missing");
  return rows[0];
}
export async function updateOrderStatus(orderId, status) {
  const result = await request("/rest/v1/rpc/faqiri_update_order_status", { method: "POST", body: { order_id: orderId, next_status: status }, admin: true });
  if (result !== status) throw new Error("order_status_update_response_missing");
  return result;
}
export async function updateOrderTracking(orderId, values) {
  return request("/rest/v1/rpc/faqiri_update_order_tracking", { method: "POST", body: { order_id: orderId, next_payment_status: values.payment_status, next_fulfillment_status: values.fulfillment_status }, admin: true });
}
export async function uploadProductImage(file, productKey) {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  if (!allowed.has(file.type) || file.size > 5 * 1024 * 1024) throw new Error("invalid_image");
  const session = await activeSession();
  if (!session?.access_token) throw new Error("admin_session_required");
  const hash = await digestFile(file);
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = "products/" + String(productKey || "new").replace(/[^a-zA-Z0-9_-]/g, "_") + "/" + crypto.randomUUID() + "." + ext;
  try {
    const response = await fetch(PROJECT_URL + "/storage/v1/object/" + STORAGE_BUCKET + "/" + path.split("/").map(encodeURIComponent).join("/"), {
      method: "POST", headers: { apikey: ANON_KEY, Authorization: "Bearer " + session.access_token, "Content-Type": file.type, "x-upsert": "false" }, body: file,
    });
    await decodeResponse(response);
  } catch (error) {
    await removeProductImage(path).catch((cleanupError) => { error.cleanupError = cleanupError; });
    throw error;
  }
  return { path, url: publicUrl(path), alt: "", source_sha256: hash };
}
export async function removeProductImage(path) {
  return request("/storage/v1/object/" + STORAGE_BUCKET, { method: "DELETE", body: { prefixes: [path] }, admin: true });
}
export function mapSeedProduct(product) {
  return { ...product, shortDescription: { en: (product.desc?.en || "").split("\n")[0], fa: (product.desc?.fa || "").split("\n")[0] },
    translationReviewRequired: [product.name?.fa, product.desc?.fa, product.note?.fa].some(hasMojibake) };
}
