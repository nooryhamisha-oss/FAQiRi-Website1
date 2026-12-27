const DB_NAME = "faqiri-public-catalog";
const STORE_NAME = "snapshots";
const CACHE_KEY = "published-catalog-v1";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function openDatabase() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readCatalogCache() {
  let db;
  try {
    db = await openDatabase();
    if (!db) return { catalog: null, cacheStatus: "unavailable", cacheValid: false };
    const record = await new Promise((resolve, reject) => {
      const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(CACHE_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    if (!record) return { catalog: null, cacheStatus: "miss", cacheValid: false };
    if (!record.catalog || Date.now() - Number(record.savedAt || 0) > MAX_AGE_MS) {
      return { catalog: null, cacheStatus: "expired", cacheValid: false, savedAt: record.savedAt || null };
    }
    if (!Array.isArray(record.catalog.products) || !Array.isArray(record.catalog.categories)
      || !record.catalog.settings || typeof record.catalog.settings !== "object") {
      return { catalog: null, cacheStatus: "invalid", cacheValid: false, savedAt: record.savedAt || null };
    }
    return { ...record, catalog: record.catalog, cacheStatus: "valid", cacheValid: true };
  } catch {
    return { catalog: null, cacheStatus: "error", cacheValid: false };
  } finally {
    db?.close();
  }
}

export async function writeCatalogCache(catalog) {
  let db;
  try {
    db = await openDatabase();
    if (!db) return;
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put({ catalog, savedAt: Date.now() }, CACHE_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } catch {
    // A cache failure must not prevent the live Supabase result from rendering.
  } finally {
    db?.close();
  }
}
