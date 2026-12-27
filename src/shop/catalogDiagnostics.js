import { SUPABASE_URL } from "../lib/supabaseClient.js";

const STORAGE_KEY = "faqiri-catalog-diagnostic-v1";
let memoryRecord = null;

function safeText(value) {
  if (value == null) return "";
  return String(value)
    .replace(/sb_(?:publishable|secret)_[a-zA-Z0-9_-]+/g, "[redacted]")
    .replace(/\beyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, "[redacted]")
    .replace(/([?&](?:apikey|api_key|token|access_token|authorization)=)[^&#\s]*/gi, "$1[redacted]")
    .slice(0, 1200);
}

export function catalogProjectUrl() {
  try { return new URL(SUPABASE_URL).origin; }
  catch { return "not_configured"; }
}

export function readCatalogDiagnostic() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return stored && typeof stored === "object" ? stored : memoryRecord;
  } catch {
    return memoryRecord;
  }
}

export function recordCatalogDiagnostic(values) {
  const record = {
    timestamp: new Date().toISOString(),
    projectUrl: catalogProjectUrl(),
    ...values,
    message: safeText(values.message),
    details: safeText(values.details),
  };
  memoryRecord = record;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(record)); } catch { /* Keep the current diagnostic in memory. */ }
  try { window.dispatchEvent(new CustomEvent("faqiri:catalog-diagnostic", { detail: record })); } catch { /* Diagnostics remain available from storage. */ }
  const log = record.state === "error" ? console.error : console.info;
  log("[FAQiRi catalog diagnostic]", record);
  return record;
}
