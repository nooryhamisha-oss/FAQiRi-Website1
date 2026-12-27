import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, CalendarDays, Check, Clock3, FolderTree, Globe, ImageOff, ImagePlus, LayoutDashboard, LogOut, Moon, Package, Plus, Save, Settings, ShoppingCart, Sun, Trash2, X } from "lucide-react";
import { useSite } from "../site/SiteContext.jsx";
import { ADMIN_UI } from "../shop/ui-i18n.js";
import { normalizeNumber } from "../shop/whatsapp.js";
import { summarizeAdminPermissionChecks } from "../shop/adminPermissionDiagnostic.js";
import { adminCategoryLabel } from "../shop/adminCategoryLabel.js";
import { productSlugForPersianName } from "../shop/productDuplicateQuery.js";
import AdminSelect from "../components/shop/AdminSelect.jsx";
import {
  bulkPublishProducts, deleteProduct, fetchAdminCatalog, findTestHandicraftCategories, getAdminPermissionDiagnostics, getAdminSession, isSupabaseConfigured,
  grantAdminRole, revokeAdminRole, saveCategory, saveProduct, saveStoreSettings, setCategoryActive, setProductStatus,
  signInAdmin, signOut, updateOrderStatus, updateOrderTracking,
} from "../shop/supabase.js";
import "../components/shop/admin.css";

const emptyProduct = (categoryId = "") => ({
  legacyId: "", dbId: "", slug: "", category_id: categoryId, name_en: "", name_fa: "",
  short_description_en: "", short_description_fa: "", description_en: "", description_fa: "",
  price: "", old_price: "", price_type_en: "", price_type_fa: "", minimum_quantity: 1, quantity_on_hand: "",
  dealQty: "", dealPrice: "", specifications: {}, variants: [], images: [],
  in_stock: true, status: "draft", featured: false, badge: "", sort_order: 0,
});

function productForm(product, categoryId = "") {
  if (!product) return emptyProduct(categoryId);
  return {
    ...emptyProduct(categoryId), dbId: product.dbId, legacyId: product.legacyId ?? "", slug: product.slug || "",
    category_id: product.cat, name_en: product.name?.en || "", name_fa: product.name?.fa || "",
    short_description_en: product.shortDescription?.en || "", short_description_fa: product.shortDescription?.fa || "",
    description_en: product.desc?.en || "", description_fa: product.desc?.fa || "",
    price: product.price, old_price: product.old ?? "", price_type_en: product.note?.en || "", price_type_fa: product.note?.fa || "",
    minimum_quantity: product.minQty || 1, dealQty: product.deal?.qty || "", dealPrice: product.deal?.price || "",
    quantity_on_hand: product.quantityOnHand ?? "",
    specifications: product.specifications && typeof product.specifications === "object" ? product.specifications : {},
    variants: Array.isArray(product.variants) ? product.variants : [],
    images: product.images || [], in_stock: product.inStock, status: product.status || "active",
    featured: product.featured, badge: product.badge || "", sort_order: product.sort_order || 0,
  };
}

function formRecord(form) {
  const nameFa = String(form.name_fa || "").trim();
  const nameEn = String(form.name_en || "").trim() || nameFa;
  const slug = String(form.slug || productSlugForPersianName(nameFa));
  return {
    dbId: form.dbId, legacy_id: form.legacyId || null, slug, category_id: form.category_id,
    name_en: nameEn, name_fa: nameFa, short_description_en: "",
    short_description_fa: "", description_en: form.description_en || "",
    description_fa: form.description_fa, price_type_en: "", price_type_fa: "",
    price: form.price, old_price: form.old_price, minimum_quantity: form.minimum_quantity, quantity_on_hand: form.quantity_on_hand,
    dealQty: "", dealPrice: "", specifications: {}, variants: [], images: form.images,
    in_stock: form.in_stock, status: form.status, featured: form.featured, badge: form.badge, sort_order: form.sort_order,
  };
}

function adminErrorMessage(error, t) {
  if (error?.message === "category_name_fa_required") return "\u0646\u0627\u0645 \u0641\u0627\u0631\u0633\u06cc \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0631\u0627 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f.";
  if (error?.message === "product_status_conflict") return "\u0648\u0636\u0639\u06cc\u062a \u0645\u062d\u0635\u0648\u0644 \u062a\u063a\u06cc\u06cc\u0631 \u0646\u06a9\u0631\u062f. \u0641\u0647\u0631\u0633\u062a \u0631\u0627 \u062a\u0627\u0632\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  if (error?.message === "product_update_not_found") return "\u0645\u062d\u0635\u0648\u0644 \u0628\u0631\u0627\u06cc \u0648\u06cc\u0631\u0627\u06cc\u0634 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f. \u0641\u0647\u0631\u0633\u062a \u0631\u0627 \u062a\u0627\u0632\u0647 \u06a9\u0646\u06cc\u062f.";
  if (error?.message === "product_duplicate_name_fa") return "\u0645\u062d\u0635\u0648\u0644\u06cc \u0628\u0627 \u0647\u0645\u06cc\u0646 \u0646\u0627\u0645 \u0641\u0627\u0631\u0633\u06cc \u0627\u0632 \u0642\u0628\u0644 \u062b\u0628\u062a \u0634\u062f\u0647 \u0627\u0633\u062a.";
  if (error?.message === "product_manage_forbidden") return "\u062d\u0633\u0627\u0628 \u0634\u0645\u0627 \u0645\u062c\u0648\u0632 \u0627\u0641\u0632\u0648\u062f\u0646 \u0645\u062d\u0635\u0648\u0644 \u0631\u0627 \u0646\u062f\u0627\u0631\u062f.";
  if (error?.message === "product_images_write_forbidden") return "\u0628\u0631\u0627\u06cc \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u062a\u0635\u0648\u06cc\u0631\u0647\u0627 \u0645\u062c\u0648\u0632 products.images.write \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.";
  if (error?.message === "product_publish_forbidden") return "\u0628\u0631\u0627\u06cc \u0627\u0646\u062a\u0634\u0627\u0631 \u0645\u062d\u0635\u0648\u0644 \u0645\u062c\u0648\u0632 products.publish \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.";
  if (error?.message === "product_delete_not_found") return "\u0645\u062d\u0635\u0648\u0644 \u062d\u0630\u0641 \u0646\u0634\u062f. \u0645\u0645\u06a9\u0646 \u0627\u0633\u062a \u0645\u062d\u0635\u0648\u0644 \u067e\u06cc\u0634\u200c\u062a\u0631 \u062d\u0630\u0641 \u0634\u062f\u0647 \u0628\u0627\u0634\u062f \u06cc\u0627 \u0645\u062c\u0648\u0632 \u06a9\u0627\u0641\u06cc \u0646\u0628\u0627\u0634\u062f.";
  if (error?.message === "product_delete_forbidden") return "\u062d\u0633\u0627\u0628 \u0634\u0645\u0627 \u0645\u062c\u0648\u0632 \u062d\u0630\u0641 \u0645\u062d\u0635\u0648\u0644 \u0631\u0627 \u0646\u062f\u0627\u0631\u062f.";
  if (error?.message === "category_update_not_found") return "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0628\u0631\u0627\u06cc \u0648\u06cc\u0631\u0627\u06cc\u0634 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f. \u0641\u0647\u0631\u0633\u062a \u0631\u0627 \u062a\u0627\u0632\u0647 \u06a9\u0646\u06cc\u062f.";
  if (error?.message === "category_create_response_missing") return "\u0633\u0631\u0648\u0631 \u0630\u062e\u06cc\u0631\u0647 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0631\u0627 \u062a\u0623\u06cc\u06cc\u062f \u0646\u06a9\u0631\u062f. \u0641\u0647\u0631\u0633\u062a \u0631\u0627 \u0628\u0628\u06cc\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  if (String(error?.message || "").includes("variants_json")) return "\u0641\u06cc\u0644\u062f \u0642\u062f\u06cc\u0645\u06cc \u06af\u0648\u0646\u0647\u200c\u0647\u0627 \u062f\u0631 \u0627\u06cc\u0646 \u0641\u0631\u0645 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0646\u0645\u06cc\u200c\u0634\u0648\u062f. \u0635\u0641\u062d\u0647 \u0631\u0627 \u062a\u0627\u0632\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  if (error?.message === "invalid_image") return "\u0641\u0631\u0645\u062a \u0639\u06a9\u0633 \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a \u06cc\u0627 \u062d\u062c\u0645 \u0622\u0646 \u0628\u06cc\u0634 \u0627\u0632 5 \u0645\u06af\u0627\u0628\u0627\u06cc\u062a \u0627\u0633\u062a.";
  if (error?.message === "admin_session_required" || error?.status === 401) return "\u0646\u0634\u0633\u062a \u0648\u0631\u0648\u062f \u067e\u0627\u06cc\u0627\u0646 \u06cc\u0627\u0641\u062a\u0647 \u0627\u0633\u062a. \u062f\u0648\u0628\u0627\u0631\u0647 \u0648\u0627\u0631\u062f \u0634\u0648\u06cc\u062f.";
  if (error?.status === 403 || error?.code === "42501") {
    const detail = [error.message, error.details, error.hint].filter(Boolean).join(" · ");
    const storage = String(error.endpoint || "").includes("/storage/");
    return (storage ? "\u062f\u0633\u062a\u0631\u0633\u06cc Storage \u0631\u062f \u0634\u062f (RLS/\u0645\u062c\u0648\u0632 products.images.write)" : "\u062f\u0633\u062a\u0631\u0633\u06cc Supabase \u0631\u062f \u0634\u062f (RLS/\u0645\u062c\u0648\u0632 \u0645\u062f\u06cc\u0631)") + (detail ? ": " + detail : "");
  }
  if (error?.code === "23505" && String(error?.message || "").includes("faqiri_categories")) return "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0628\u0627 \u0627\u06cc\u0646 \u0646\u0627\u0645 \u0627\u0632 \u0642\u0628\u0644 \u062b\u0628\u062a \u0634\u062f\u0647 \u0627\u0633\u062a.";
  if (error?.code === "23505") return t.duplicateProduct;
  if (error?.code === "23503") return "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0648\u0627\u0644\u062f \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f. \u0641\u0647\u0631\u0633\u062a \u0631\u0627 \u062a\u0627\u0632\u0647 \u06a9\u0646\u06cc\u062f.";
  if (error?.code === "23502" || error?.message === "product_publish_conflict") return t.invalidProductData;
  if (error?.status === 400) {
    const detail = [error.message, error.details, error.hint].filter(Boolean).join(" ? ");
    return "\u067e\u0627\u06cc\u06af\u0627\u0647 \u062f\u0627\u062f\u0647 \u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0631\u0627 \u0631\u062f \u06a9\u0631\u062f" + (detail ? ": " + detail : "");
  }
  if (error instanceof TypeError || error?.message === "Failed to fetch") return t.networkError;
  const detail = [error?.message, error?.details, error?.hint, error?.cleanupError?.message].filter(Boolean).join(" ? ");
  return t.saveError + (detail ? " " + detail : error?.status ? " (" + error.status + ")" : error?.code ? " (" + error.code + ")" : "");
}

function AdminControls({ lang, setLang, dark, toggleDark, t, onLogout, busy }) {
  const themeTooltip = dark ? t.switchToLight : t.switchToDark;
  return <div className="admin-header-actions">
    <button type="button" className="admin-icon-button" onClick={() => setLang(lang === "fa" ? "en" : "fa")} disabled={busy} aria-label={t.switchLanguage} data-tooltip={t.switchLanguage}><Globe size={19} aria-hidden="true" /></button>
    <button type="button" className="admin-icon-button" onClick={toggleDark} disabled={busy} aria-label={themeTooltip} data-tooltip={themeTooltip}>{dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}</button>
    {onLogout && <button type="button" className="admin-icon-button" onClick={onLogout} disabled={busy} aria-label={t.signOut} data-tooltip={t.signOut}><LogOut size={19} aria-hidden="true" /></button>}
  </div>;
}

export default function Admin() {
  const { lang, setLang, dark, toggleDark } = useSite();
  const fa = lang === "fa";
  const t = ADMIN_UI[fa ? "fa" : "en"];
  const productName = (product) => (fa ? product.name?.fa : product.name?.en)?.trim() || t.unnamedProduct;
  const categoryName = (category) => adminCategoryLabel(category, fa ? "fa" : "en", t.unnamedCategory);
  const productStatusLabel = (status) => status === "active" || status === "published" ? t.published : status === "draft" ? t.draft : status === "archived" ? t.archived : t.unknownStatus;
  const roleLabel = (roleKey) => t.roles[roleKey] || t.unknownRole;
  const overviewText = fa ? {
    recentProducts: "محصولات اخیر", recentOrders: "سفارش‌های اخیر", noRecentProducts: "هنوز محصولی ثبت نشده است.",
    noRecentOrders: "هنوز سفارشی ثبت نشده است.", productsUnavailable: "دسترسی به محصولات در دسترس نیست.",
    ordersUnavailable: "دسترسی به سفارش‌ها در دسترس نیست.", noImage: "تصویر ندارد", loading: "در حال دریافت اطلاعات داشبورد...",
    loadError: "بارگذاری اطلاعات داشبورد ناموفق بود.", retry: "تلاش دوباره",
  } : {
    recentProducts: "Recent products", recentOrders: "Recent orders", noRecentProducts: "No products have been added yet.",
    noRecentOrders: "No orders have been recorded yet.", productsUnavailable: "Product data is unavailable for this account.",
    ordersUnavailable: "Order data is unavailable for this account.", noImage: "No image", loading: "Loading dashboard data…",
    loadError: "Dashboard data could not be loaded.", retry: "Try again",
  };
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("overview");
  const [productQuery, setProductQuery] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [productPage, setProductPage] = useState(0);
  const [selectedPublishIds, setSelectedPublishIds] = useState([]);
  const [catalog, setCatalog] = useState({ products: [], categories: [], settings: {} });
  const [overviewLoadState, setOverviewLoadState] = useState("loading");
  const [adminAccessDiagnostic, setAdminAccessDiagnostic] = useState({ state: "checking", permissions: null });
  const [busy, setBusy] = useState(false);
  const busyLock = useRef(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [settingsForm, setSettingsForm] = useState({ whatsapp: "", contact_email: "", contact_phone: "", hero_image: "", currency: "AFN", accepting_orders: true, public_settings: {} });
  const [categoryForm, setCategoryForm] = useState({ id: "", slug: "", parent_id: "", name_en: "", name_fa: "", icon: "image", sort_order: 0, active: true });
  const [categoryEditing, setCategoryEditing] = useState("");
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [testCategoryCheck, setTestCategoryCheck] = useState({ state: "idle", rows: [], status: null, message: "" });
  const testCategoryCheckLock = useRef(false);
  const [adminUserId, setAdminUserId] = useState("");
  const [adminRoleKey, setAdminRoleKey] = useState("store_admin");
  const reload = useCallback(async () => {
    setOverviewLoadState("loading");
    setAdminAccessDiagnostic({ state: "checking", permissions: null });
    let checkedPermissions;
    try {
      checkedPermissions = await getAdminPermissionDiagnostics();
    } catch (cause) {
      setAdminAccessDiagnostic({ state: "error", permissions: null });
      setOverviewLoadState("error");
      throw cause;
    }
    setAdminAccessDiagnostic({ state: "ready", permissions: summarizeAdminPermissionChecks(checkedPermissions) });
    try {
      const next = await fetchAdminCatalog();
      setCatalog(next);
      setSettingsForm({
        whatsapp: next.settings.whatsapp || "", contact_email: next.settings.contact_email || "",
        contact_phone: next.settings.contact_phone || "", hero_image: next.settings.hero_image || "",
        currency: next.settings.currency || "AFN", accepting_orders: next.settings.accepting_orders !== false,
        public_settings: next.settings.public_settings || {},
      });
      setOverviewLoadState("ready");
    } catch (cause) {
      setOverviewLoadState("error");
      throw cause;
    }
  }, []);

  useEffect(() => {
    getAdminSession().then((next) => {
      if (next) {
        setSession(next);
        reload().catch(() => setError(t.loadError));
      }
    }).finally(() => setBooting(false));
  }, [reload, t.loadError]);

  const counts = useMemo(() => ({
    all: catalog.permissions?.["products.read"] ? catalog.products.length : "—",
    active: catalog.permissions?.["products.read"] ? catalog.products.filter((product) => product.status === "active").length : "—",
    draft: catalog.permissions?.["products.read"] ? catalog.products.filter((product) => product.status === "draft").length : "—",
    out: catalog.permissions?.["products.read"] ? catalog.products.filter((product) => product.status === "active" && !product.inStock).length : "—",
    categories: catalog.permissions?.["products.read"] || catalog.permissions?.["categories.manage"] ? catalog.categories.length : "—",
    orders: catalog.permissions?.["orders.read"] ? catalog.orders?.length || 0 : "—",
  }), [catalog]);
  const visibleProducts = useMemo(() => catalog.products.filter((product) => {
    const matchesText = (product.name?.en + " " + product.name?.fa + " " + product.slug).toLowerCase().includes(productQuery.trim().toLowerCase());
    return matchesText && (productStatusFilter === "all" || product.status === productStatusFilter);
  }), [catalog.products, productQuery, productStatusFilter]);
  const pageProducts = visibleProducts.slice(productPage * 12, productPage * 12 + 12);
  const recentProducts = useMemo(() => [...catalog.products]
    .sort((a, b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0))
    .slice(0, 5), [catalog.products]);
  const recentOrders = useMemo(() => [...(catalog.orders || [])]
    .sort((a, b) => (Date.parse(b.created_at || "") || 0) - (Date.parse(a.created_at || "") || 0))
    .slice(0, 5), [catalog.orders]);
  const overviewDate = (value) => {
    if (!value || Number.isNaN(Date.parse(value))) return "—";
    return new Intl.DateTimeFormat(fa ? "fa-AF" : "en-US", { dateStyle: "medium" }).format(new Date(value));
  };
  const canPublishProducts = Boolean(catalog.permissions?.["products.manage"] && catalog.permissions?.["products.publish"]);
  const filteredDrafts = visibleProducts.filter((product) => product.status === "draft" && product.dbId);
  const selectedDraftIds = catalog.products.filter((product) => product.status === "draft" && selectedPublishIds.includes(product.dbId)).map((product) => product.dbId);
  const allFilteredDraftsSelected = filteredDrafts.length > 0 && filteredDrafts.every((product) => selectedPublishIds.includes(product.dbId));

  const run = async (operation, successMessage = t.saveSuccess) => {
    if (busyLock.current) return;
    busyLock.current = true;
    setBusy(true); setError(""); setNotice("");
    try {
      await operation();
      await reload();
      setNotice(successMessage);
    } catch (cause) {
      setError(adminErrorMessage(cause, t));
    } finally { busyLock.current = false; setBusy(false); }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const next = await signInAdmin(email.trim(), password);
      setSession(next); setPassword(""); await reload();
    } catch (cause) {
      setError(cause.message === "not_store_admin" ? t.denied : t.loginError);
    } finally { setBusy(false); }
  };

  const logout = async () => { setSession(null); setCatalog({ products: [], categories: [], settings: {} }); await signOut(); };
  const editProduct = (product = null) => {
    const defaultCategory = catalog.categories.find((category) => category.active)?.id || catalog.categories[0]?.id || "";
    setEditing(product?.dbId || "new"); setForm(productForm(product, defaultCategory)); setTab("products"); setError("");
  };
  const updateForm = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const submitProduct = async (event) => {
    event.preventDefault();
    if (busy) return;
    const record = formRecord(form);
    if (!record.name_fa.trim() || !record.category_id || record.price === "" || !Number.isFinite(Number(record.price)) || Number(record.price) < 0) { setError(t.required); return; }
    if (form.old_price !== "" && (!Number.isFinite(Number(form.old_price)) || Number(form.old_price) < 0)) { setError(t.required); return; }
    if (form.quantity_on_hand !== "" && (!Number.isInteger(Number(form.quantity_on_hand)) || Number(form.quantity_on_hand) < 0)) { setError(t.required); return; }
    await run(async () => {
      try {
        await saveProduct(record, catalog.permissions, {
          onImageProgress: (image, uploadState) => setForm((current) => ({
            ...current,
            images: current.images.map((item) => item.localId === image.localId ? { ...item, uploadState } : item),
          })),
        });
      }
      catch (cause) {
        if (record.dbId) { setEditing(record.dbId); setForm((current) => ({ ...current, dbId: record.dbId })); }
        throw cause;
      }
      form.images.filter((image) => image.file && image.url).forEach((image) => URL.revokeObjectURL(image.url));
      setEditing(null); setForm(emptyProduct());
    }, "\u0645\u062d\u0635\u0648\u0644 \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.");
  };

  const addImages = (event) => {
    const files = [...event.target.files || []]; event.target.value = "";
    if (!files.length) return;
    const validFiles = files.filter((file) => ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) && file.size <= 5 * 1024 * 1024);
    if (validFiles.length !== files.length) setError(t.invalidImage);
    if (!validFiles.length) return;
    const added = validFiles.map((file) => ({ localId: crypto.randomUUID(), file, url: URL.createObjectURL(file), alt: "", uploadState: "pending" }));
    setError("");
    setForm((current) => ({ ...current, images: [...current.images, ...added] }));
  };

  const removeImage = (index) => {
    if (!window.confirm(t.confirmRemoveImage)) return;
    const image = form.images[index];
    if (image?.file && image.url) URL.revokeObjectURL(image.url);
    setForm((current) => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }));
  };

  const cancelProductEdit = () => {
    form.images.filter((image) => image.file && image.url).forEach((image) => URL.revokeObjectURL(image.url));
    setEditing(null); setForm(emptyProduct());
  };

  const shiftImage = (index, delta) => setForm((current) => {
    const target = index + delta;
    if (target < 0 || target >= current.images.length) return current;
    const images = [...current.images]; [images[index], images[target]] = [images[target], images[index]];
    return { ...current, images };
  });

  const makePrimaryImage = (index) => setForm((current) => {
    if (index <= 0 || index >= current.images.length) return current;
    const images = [...current.images];
    images.unshift(images.splice(index, 1)[0]);
    return { ...current, images };
  });

  const saveSettings = async (event) => {
    event.preventDefault();
    if (busy) return;
    const phone = normalizeNumber(settingsForm.whatsapp);
    if (!phone || phone.length < 8 || phone.length > 15) { setError(t.required); return; }
    if (settingsForm.hero_image) {
      try { const url = new URL(settingsForm.hero_image); if (!/^https?:$/.test(url.protocol)) throw new Error(); }
      catch { setError(t.required); return; }
    }
    await run(() => saveStoreSettings(settingsForm));
  };

  const saveCategoryForm = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (catalog.permissions?.["categories.manage"] !== true) {
      setError("حساب فعلی مجوز categories.manage ندارد. وضعیت نقش و مجوزهای این کاربر را در Supabase بررسی کنید.");
      return;
    }
    const nameFa = String(categoryForm.name_fa || "").trim();
    const nameEn = String(categoryForm.name_en || "").trim() || nameFa;
    if (!nameFa || !nameEn) { setError(t.required); return; }
    await run(async () => {
      await saveCategory({ ...categoryForm, name_fa: nameFa, name_en: nameEn, originalId: categoryEditing || undefined });
      setCategoryEditing(""); setCategoryForm({ id: "", slug: "", parent_id: "", name_en: "", name_fa: "", icon: "image", sort_order: 0, active: true });
      setCategoryFormOpen(false);
    }, "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.");
  };

  const categoryEdit = (category) => {
    setCategoryEditing(category.id);
    setCategoryForm({ ...category, originalId: category.id });
    setCategoryFormOpen(true);
  };

  const startCategory = () => {
    setCategoryEditing("");
    setCategoryForm({ id: "", slug: "", parent_id: "", name_en: "", name_fa: "", description_fa: "", icon: "image", sort_order: 0, active: true });
    setCategoryFormOpen(true);
    setError(""); setNotice("");
  };

  const toggleCategory = (category) => run(() => setCategoryActive(category, !category.active));
  const checkTestCategory = async () => {
    if (busy || testCategoryCheckLock.current) return;
    testCategoryCheckLock.current = true;
    setTestCategoryCheck({ state: "loading", rows: [], status: null, message: "" });
    try {
      if (catalog.permissions?.["categories.manage"] !== true) throw new Error("category_manage_forbidden");
      const rows = await findTestHandicraftCategories();
      setTestCategoryCheck({ state: rows.length ? "found" : "not_found", rows, status: 200, message: "" });
    } catch (cause) {
      const raw = String(cause?.message || "خطای نامشخص در بررسی دسته‌بندی");
      const safeMessage = raw
        .replace(/sb_(?:publishable|secret)_[a-zA-Z0-9_-]+/g, "[حذف شد]")
        .replace(/\beyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, "[حذف شد]")
        .replace(/([?&](?:apikey|api_key|token|access_token|authorization)=)[^&#\s]*/gi, "$1[حذف شد]")
        .slice(0, 700);
      setTestCategoryCheck({ state: "error", rows: [], status: Number(cause?.status) || null, message: safeMessage });
    } finally {
      testCategoryCheckLock.current = false;
    }
  };
  const changeOrder = (order, status) => {
    if (status === "cancelled" && !window.confirm(t.confirmCancelOrder)) return;
    run(async () => { await updateOrderStatus(order.id, status); });
  };

  const changeStatus = (product, status) => {
    if (status === "active" && product.status !== "draft") return;
    const confirmation = status === "archived" ? t.confirmArchive : status === "draft" ? t.confirmUnpublish : t.confirmPublish;
    if (!window.confirm(confirmation)) return;
    run(() => setProductStatus(product, status));
  };

  const removeProduct = (product) => {
    if (!window.confirm(t.confirmDelete)) return;
    run(() => deleteProduct(product));
  };

  const togglePublishSelection = (productId) => setSelectedPublishIds((current) => current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId]);

  const toggleAllFilteredDrafts = () => {
    const filteredIds = new Set(filteredDrafts.map((product) => product.dbId));
    setSelectedPublishIds((current) => allFilteredDraftsSelected
      ? current.filter((id) => !filteredIds.has(id))
      : [...new Set([...current, ...filteredIds])]);
  };

  const publishSelectedProducts = async () => {
    if (busy) return;
    const selectedDrafts = catalog.products.filter((product) => product.status === "draft" && selectedPublishIds.includes(product.dbId));
    if (!selectedDrafts.length || !window.confirm(t.confirmBulkPublish(selectedDrafts.length))) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await bulkPublishProducts(selectedDrafts.map((product) => product.dbId));
      setSelectedPublishIds([]);
      await reload().catch(() => {});
      setNotice(t.bulkPublishResult(result.published, result.failed));
    } catch {
      setSelectedPublishIds([]);
      await reload().catch(() => {});
      setError(t.bulkPublishResult(0, selectedDrafts.length));
    } finally { setBusy(false); }
  };

  if (!isSupabaseConfigured) return <main className={`admin-page${dark ? " dark" : ""}`} lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"}>
    <div className="admin-topbar"><p className="admin-kicker">FAQiRi / {t.adminLabel}</p><AdminControls lang={lang} setLang={setLang} dark={dark} toggleDark={toggleDark} t={t} /></div>
    <section className="admin-setup"><h1>{t.title}</h1><p>{t.setup}</p><code>VITE_SUPABASE_URL<br />VITE_SUPABASE_PUBLISHABLE_KEY</code></section>
  </main>;

  if (booting) return <main className={`admin-page${dark ? " dark" : ""}`} lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"}><div className="admin-topbar"><p className="admin-kicker">FAQiRi / {t.adminLabel}</p><AdminControls lang={lang} setLang={setLang} dark={dark} toggleDark={toggleDark} t={t} busy /></div><p className="admin-loading">{t.loading}</p></main>;

  if (!session) return <main className={`admin-page${dark ? " dark" : ""}`} lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"}>
    <div className="admin-topbar"><p className="admin-kicker">FAQiRi / {t.adminLabel}</p><AdminControls lang={lang} setLang={setLang} dark={dark} toggleDark={toggleDark} t={t} busy={busy} /></div>
    <form className="admin-login" onSubmit={handleLogin}>
      <p className="admin-kicker">FAQiRi</p><h1>{t.login}</h1>
      <label>{t.email}<input type="email" required autoComplete="username" disabled={busy} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>{t.password}<input type="password" required autoComplete="current-password" disabled={busy} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="admin-primary" disabled={busy}>{busy ? t.loading : t.signIn}</button>
    </form>
  </main>;

  return <main className={`admin-page${dark ? " dark" : ""}`} lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"}>
    <header className="admin-header"><div><p className="admin-kicker">FAQiRi / {t.adminLabel}</p><h1>{t.title}</h1><p>{t.subtitle}</p></div><AdminControls lang={lang} setLang={setLang} dark={dark} toggleDark={toggleDark} t={t} onLogout={logout} busy={busy} /></header>
    <nav className="admin-tabs" aria-label={t.title}>
      {[{ id: "overview", label: t.overview, visible: true, Icon: LayoutDashboard }, { id: "products", label: t.products, visible: Boolean(catalog.permissions?.["products.read"]), Icon: Package }, { id: "categories", label: t.categories, visible: Boolean(catalog.permissions?.["categories.manage"] || catalog.permissions?.["products.read"]), Icon: FolderTree }, { id: "orders", label: t.orders, visible: Boolean(catalog.permissions?.["orders.read"]), Icon: ShoppingCart }, { id: "settings", label: t.settings, visible: Boolean(catalog.permissions?.["settings.manage"] || catalog.permissions?.["roles.manage"]), Icon: Settings }].filter((item) => item.visible).map(({ id, label, Icon }) => <button key={id} type="button" className={`admin-tab${tab === id ? " active" : ""}`} aria-pressed={tab === id} disabled={busy} onClick={() => { setTab(id); setEditing(null); }}><Icon size={18} aria-hidden="true" /><span>{label}</span></button>)}
    </nav>

    {busy && <p className="admin-progress" role="status">{t.working}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-success" role="status"><Check size={16} />{notice}</p>}

    {tab === "overview" && <section className="admin-overview" aria-busy={overviewLoadState === "loading"}>
      {overviewLoadState === "loading" ? <div className="admin-overview-state" role="status"><Clock3 size={18} aria-hidden="true" />{overviewText.loading}</div>
        : overviewLoadState === "error" ? <div className="admin-overview-state is-error" role="alert"><span>{overviewText.loadError}</span><button type="button" className="admin-secondary" disabled={busy} onClick={() => reload().catch(() => setError(t.loadError))}>{overviewText.retry}</button></div>
          : <>
            <div className="admin-overview-stat-grid">
              {[
                { label: t.totalProducts, value: counts.all, Icon: Package },
                { label: t.activeProducts, value: counts.active, Icon: BadgeCheck },
                { label: t.categories, value: counts.categories, Icon: FolderTree },
                { label: t.orders, value: counts.orders, Icon: ShoppingCart },
              ].map(({ label, value, Icon }) => <article className="admin-overview-stat-card" key={label}>
                <span className="admin-overview-stat-icon"><Icon size={19} aria-hidden="true" /></span>
                <div><span className="admin-overview-stat-label">{label}</span><strong>{value}</strong></div>
              </article>)}
            </div>
            <div className="admin-overview-recent-grid">
              <section className="admin-overview-panel" aria-labelledby="admin-recent-products-title">
                <div className="admin-overview-panel-head"><h2 id="admin-recent-products-title"><Package size={18} aria-hidden="true" />{overviewText.recentProducts}</h2></div>
                {!catalog.permissions?.["products.read"] ? <p className="admin-overview-empty">{overviewText.productsUnavailable}</p>
                  : recentProducts.length ? <div className="admin-overview-list">{recentProducts.map((product) => {
                    const image = (product.images || []).find((item) => typeof item === "string" ? item : item?.url);
                    const imageUrl = typeof image === "string" ? image : image?.url;
                    const statusClass = product.status === "active" || product.status === "published" ? "published" : product.status === "draft" ? "draft" : "other";
                    return <article className="admin-overview-product-row" key={product.dbId}>
                      {imageUrl ? <img className="admin-overview-product-image" src={imageUrl} alt={productName(product)} loading="lazy" /> : <span className="admin-overview-product-image is-empty" aria-label={overviewText.noImage}><ImageOff size={19} aria-hidden="true" /></span>}
                      <div className="admin-overview-item-main"><strong>{productName(product)}</strong><span>{product.price} {catalog.settings.currency || "AFN"}</span></div>
                      <span className={`admin-overview-status is-${statusClass}`}>{productStatusLabel(product.status)}</span>
                    </article>;
                  })}</div> : <p className="admin-overview-empty">{overviewText.noRecentProducts}</p>}
              </section>
              <section className="admin-overview-panel" aria-labelledby="admin-recent-orders-title">
                <div className="admin-overview-panel-head"><h2 id="admin-recent-orders-title"><ShoppingCart size={18} aria-hidden="true" />{overviewText.recentOrders}</h2></div>
                {!catalog.permissions?.["orders.read"] ? <p className="admin-overview-empty">{overviewText.ordersUnavailable}</p>
                  : recentOrders.length ? <div className="admin-overview-list">{recentOrders.map((order) => <article className="admin-overview-order-row" key={order.id}>
                    <div className="admin-overview-item-main"><strong>{t.orderNumber} #{order.order_number ?? "—"}</strong><span><CalendarDays size={14} aria-hidden="true" />{overviewDate(order.created_at)}</span></div>
                    <strong className="admin-overview-order-total">{order.total_amount ?? "—"}{order.currency ? ` ${order.currency}` : ""}</strong>
                    <span className="admin-overview-status is-order">{t.orderStatuses[order.status] || t.unknownStatus}</span>
                  </article>)}</div> : <p className="admin-overview-empty">{overviewText.noRecentOrders}</p>}
              </section>
            </div>
          </>}
    </section>}

    {tab === "products" && <section className="admin-panel">
        <div className="admin-section-heading"><h2>{t.products} ({catalog.products.length})</h2>{catalog.permissions?.["products.manage"] && <button type="button" className="admin-primary" disabled={busy} onClick={() => editProduct()}><Plus size={16} />{t.addProduct}</button>}</div>
      {editing && <form className="admin-form" onSubmit={submitProduct} dir={fa ? "rtl" : "ltr"}>
        <div className="admin-section-heading"><h2>{editing === "new" ? "\u0627\u0641\u0632\u0648\u062f\u0646 \u0645\u062d\u0635\u0648\u0644" : "\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0645\u062d\u0635\u0648\u0644"}</h2><button type="button" className="admin-secondary" disabled={busy} onClick={cancelProductEdit}><X size={16} />{"\u0644\u063a\u0648"}</button></div>
        <p className="admin-help">{"\u0646\u0627\u0645 \u0641\u0627\u0631\u0633\u06cc\u060c \u0642\u06cc\u0645\u062a \u0648 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0631\u0627 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f. \u0627\u0641\u0632\u0648\u062f\u0646 \u0639\u06a9\u0633 \u0627\u062e\u062a\u06cc\u0627\u0631\u06cc \u0627\u0633\u062a."}</p>
        <fieldset className="admin-form-grid admin-fieldset" disabled={busy}>
          <label>{"\u0646\u0627\u0645 \u0645\u062d\u0635\u0648\u0644 (\u0641\u0627\u0631\u0633\u06cc) *"}<input required value={form.name_fa} onChange={updateForm("name_fa")} autoFocus /></label>
          <label>{"\u0646\u0627\u0645 \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)"}<input value={form.name_en} onChange={updateForm("name_en")} /></label>
          <label>{"\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc *"}<AdminSelect required ariaLabel={fa ? "دسته‌بندی" : "Category"} dir={fa ? "rtl" : "ltr"} disabled={busy} value={form.category_id} onChange={updateForm("category_id")} options={[{ value: "", label: "انتخاب دسته‌بندی" }, ...catalog.categories.filter((category) => category.active || category.id === form.category_id).map((category) => ({ value: category.id, label: categoryName(category) }))]} /></label>
          <label>{"\u0642\u06cc\u0645\u062a (\u0627\u0641\u063a\u0627\u0646\u06cc) *"}<input required min="0" type="number" step="0.01" value={form.price} onChange={updateForm("price")} /></label>
          <label>{"\u0642\u06cc\u0645\u062a \u0642\u0628\u0644\u06cc (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)"}<input min="0" type="number" step="0.01" value={form.old_price} onChange={updateForm("old_price")} /></label>
          {catalog.permissions?.["inventory.manage"] && <><label>{"\u062a\u0639\u062f\u0627\u062f \u0645\u0648\u062c\u0648\u062f"}<input min="0" type="number" value={form.quantity_on_hand} onChange={updateForm("quantity_on_hand")} /></label><label className="admin-check"><input type="checkbox" checked={form.in_stock} onChange={updateForm("in_stock")} />{"\u0645\u0648\u062c\u0648\u062f \u0628\u0631\u0627\u06cc \u0633\u0641\u0627\u0631\u0634"}</label></>}
          <label className="admin-wide">{"\u062a\u0648\u0636\u06cc\u062d \u0641\u0627\u0631\u0633\u06cc"}<textarea value={form.description_fa} onChange={updateForm("description_fa")} rows="5" /></label>
          <label className="admin-wide">{"\u062a\u0648\u0636\u06cc\u062d \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc"}<textarea value={form.description_en} onChange={updateForm("description_en")} rows="5" dir="ltr" /></label>
          {canPublishProducts && <label>{"\u0648\u0636\u0639\u06cc\u062a \u0645\u062d\u0635\u0648\u0644"}<AdminSelect ariaLabel={fa ? "وضعیت محصول" : "Product status"} dir={fa ? "rtl" : "ltr"} disabled={busy} value={form.status === "active" ? "active" : "draft"} onChange={updateForm("status")} options={[{ value: "draft", label: "پیش‌نویس" }, { value: "active", label: "منتشرشده" }]} /></label>}
        </fieldset>
        <section className="admin-images"><div className="admin-section-heading"><h3>{"\u062a\u0635\u0627\u0648\u06cc\u0631 \u0645\u062d\u0635\u0648\u0644"}</h3>{catalog.permissions?.["products.images.write"] ? <label className="admin-upload"><ImagePlus size={17} />{t.choosePhoto}<input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={addImages} /></label> : <p className="admin-help admin-inline-error">{"\u062d\u0633\u0627\u0628 \u0634\u0645\u0627 \u0645\u062c\u0648\u0632 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u0639\u06a9\u0633 \u0646\u062f\u0627\u0631\u062f."}</p>}</div>
          <p className="admin-help">{"\u062d\u062f\u0627\u06a9\u062b\u0631 \u062d\u062c\u0645 \u0647\u0631 \u0639\u06a9\u0633 5 \u0645\u06af\u0627\u0628\u0627\u06cc\u062a \u0627\u0633\u062a. \u0639\u06a9\u0633 \u0627\u0648\u0644\u060c \u062a\u0635\u0648\u06cc\u0631 \u0627\u0635\u0644\u06cc \u0645\u062d\u0635\u0648\u0644 \u062e\u0648\u0627\u0647\u062f \u0628\u0648\u062f."}</p>
          <div className="admin-image-grid">{form.images.map((image, index) => <article key={image.path || image.url || index}><img src={typeof image === "string" ? image : image.url} alt={image.alt || "\u062a\u0635\u0648\u06cc\u0631 \u0645\u062d\u0635\u0648\u0644"} /><small>{image.uploadState === "uploading" ? "\u062f\u0631 \u062d\u0627\u0644 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc..." : image.uploadState === "failed" ? "\u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u0646\u0627\u0645\u0648\u0641\u0642" : index === 0 ? "\u062a\u0635\u0648\u06cc\u0631 \u0627\u0635\u0644\u06cc" : "\u0622\u0645\u0627\u062f\u0647 \u0630\u062e\u06cc\u0631\u0647"}</small><div>{index !== 0 && <button type="button" disabled={busy} onClick={() => makePrimaryImage(index)} aria-label={"\u062a\u0639\u06cc\u06cc\u0646 \u0628\u0647 \u0639\u0646\u0648\u0627\u0646 \u062a\u0635\u0648\u06cc\u0631 \u0627\u0635\u0644\u06cc"}>{"\u062a\u0635\u0648\u06cc\u0631 \u0627\u0635\u0644\u06cc"}</button>}<button type="button" className="danger" disabled={busy} onClick={() => removeImage(index)} aria-label={"\u062d\u0630\u0641 \u062a\u0635\u0648\u06cc\u0631"}><Trash2 size={15} /></button></div></article>)}</div>
        </section>

        <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={cancelProductEdit}>{"\u0644\u063a\u0648"}</button><button type="submit" className="admin-primary" disabled={busy}><Save size={16} />{busy ? "\u062f\u0631 \u062d\u0627\u0644 \u0630\u062e\u06cc\u0631\u0647..." : "\u0630\u062e\u06cc\u0631\u0647 \u0645\u062d\u0635\u0648\u0644"}</button></div>
      </form>}
        <div className="admin-form-grid admin-product-filters"><label>{t.search}<input disabled={busy} value={productQuery} onChange={(event) => { setProductQuery(event.target.value); setProductPage(0); }} /></label><label>{t.status}<AdminSelect ariaLabel={t.status} dir={fa ? "rtl" : "ltr"} disabled={busy} value={productStatusFilter} onChange={(event) => { setProductStatusFilter(event.target.value); setProductPage(0); }} options={[["all", t.all], ["active", t.published], ["draft", t.draft], ["archived", t.archived]].map(([value, label]) => ({ value, label }))} /></label></div>
        {canPublishProducts && <div className="admin-bulk-publish">
          <label className="admin-check"><input type="checkbox" checked={allFilteredDraftsSelected} disabled={busy || !filteredDrafts.length} onChange={toggleAllFilteredDrafts} />{t.selectAllFilteredDrafts}</label>
          <span>{t.selectedDraftCount(selectedDraftIds.length)}</span>
          <button type="button" className="admin-primary" disabled={busy || !selectedDraftIds.length} onClick={publishSelectedProducts}>{t.bulkPublish}</button>
        </div>}
        <div className="admin-product-list">{pageProducts.map((product) => <article key={product.dbId} className="admin-product-row">
          {canPublishProducts && product.status === "draft" && <label className="admin-product-select"><input type="checkbox" checked={selectedPublishIds.includes(product.dbId)} disabled={busy} onChange={() => togglePublishSelection(product.dbId)} aria-label={`${t.bulkPublish}: ${productName(product)}`} /></label>}
          <div><strong>{productName(product)}</strong><span>{product.legacyId ? `#${product.legacyId} · ` : ""}{categoryName(catalog.categories.find((item) => item.id === product.cat) || {})} · {product.price} AFN{product.translationReviewRequired ? ` · ${t.translationReview}` : ""}</span></div>
          <div className="admin-row-actions">{catalog.permissions?.["products.manage"] && (product.status !== "active" || catalog.permissions?.["products.publish"]) && <button type="button" disabled={busy} onClick={() => editProduct(product)}>{t.edit}</button>}{canPublishProducts && (product.status === "active" || product.status === "draft") && <button type="button" disabled={busy} onClick={() => changeStatus(product, product.status === "active" ? "draft" : "active")}>{product.status === "active" ? t.unpublish : t.publish}</button>}{catalog.permissions?.["products.delete"] && <button type="button" className="danger" disabled={busy} onClick={() => removeProduct(product)} aria-label={`${t.delete}: ${productName(product)}`}><Trash2 size={16} /></button>}</div>
        </article>)}</div>
        {!pageProducts.length && <p className="admin-help">{t.noProducts}</p>}
        <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy || productPage === 0} onClick={() => setProductPage((page) => Math.max(0, page - 1))}>{t.previous}</button><span>{t.pageOf(productPage + 1, Math.max(1, Math.ceil(visibleProducts.length / 12)))}</span><button type="button" className="admin-secondary" disabled={busy || (productPage + 1) * 12 >= visibleProducts.length} onClick={() => setProductPage((page) => page + 1)}>{t.next}</button></div>

    </section>}

    {tab === "categories" && <section className="admin-panel">
      <div className="admin-section-heading"><h2>{"\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc\u200c\u0647\u0627"}</h2>{catalog.permissions?.["categories.manage"] && <button type="button" className="admin-primary" disabled={busy} onClick={startCategory}><Plus size={16} />{"\u0627\u0641\u0632\u0648\u062f\u0646 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc"}</button>}</div>
      {catalog.permissions?.["categories.manage"] && categoryFormOpen && <form className="admin-form admin-category-form" dir={fa ? "rtl" : "ltr"} onSubmit={saveCategoryForm}>
        <div className="admin-section-heading"><h3>{categoryEditing ? "\u0648\u06cc\u0631\u0627\u06cc\u0634 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc" : "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u062c\u062f\u06cc\u062f"}</h3><button type="button" className="admin-secondary" disabled={busy} onClick={() => { setCategoryFormOpen(false); setCategoryEditing(""); }}>{"\u0644\u063a\u0648"}</button></div>
        <fieldset className="admin-form-grid admin-fieldset" disabled={busy}>
          <label>{"\u0646\u0627\u0645 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0628\u0647 \u0641\u0627\u0631\u0633\u06cc *"}<input required value={categoryForm.name_fa || ""} onChange={(event) => setCategoryForm((current) => ({ ...current, name_fa: event.target.value }))} /></label>
          <label>{"\u0646\u0627\u0645 \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)"}<input value={categoryForm.name_en || ""} onChange={(event) => setCategoryForm((current) => ({ ...current, name_en: event.target.value }))} /></label>
          <label>{"\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0648\u0627\u0644\u062f (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)"}<AdminSelect ariaLabel={fa ? "دسته‌بندی والد (اختیاری)" : "Parent category (optional)"} dir={fa ? "rtl" : "ltr"} disabled={busy} value={categoryForm.parent_id || ""} onChange={(event) => setCategoryForm((current) => ({ ...current, parent_id: event.target.value }))} options={[{ value: "", label: "بدون والد" }, ...catalog.categories.filter((category) => category.id !== categoryEditing && !category.parent_id).map((category) => ({ value: category.id, label: categoryName(category) }))]} /></label>
          <label className="admin-wide">{"\u062a\u0648\u0636\u06cc\u062d \u06a9\u0648\u062a\u0627\u0647 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)"}<textarea rows="3" value={categoryForm.description_fa || ""} onChange={(event) => setCategoryForm((current) => ({ ...current, description_fa: event.target.value }))} /></label>
        </fieldset>
        <p className="admin-help">{"\u0634\u0646\u0627\u0633\u0647 \u0628\u0647\u200c\u0637\u0648\u0631 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0633\u0627\u062e\u062a\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f. \u062f\u0631 \u0633\u0627\u062e\u062a\u0627\u0631 \u0641\u0639\u0644\u06cc \u0628\u0631\u0627\u06cc \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0639\u06a9\u0633 \u0648\u062c\u0648\u062f \u0646\u062f\u0627\u0631\u062f."}</p>
        <div className="admin-form-actions"><button type="submit" className="admin-primary" disabled={busy}><Save size={16} />{busy ? "\u062f\u0631 \u062d\u0627\u0644 \u0630\u062e\u06cc\u0631\u0647..." : "\u0630\u062e\u06cc\u0631\u0647"}</button></div>
      </form>}
      <p className="admin-help">{"\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc\u200c\u0647\u0627\u06cc \u0645\u0648\u062c\u0648\u062f \u0631\u0627 \u0627\u0632 \u0627\u06cc\u0646\u062c\u0627 \u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0646\u06cc\u062f."}</p>
      {catalog.permissions?.["categories.manage"] && <div className="admin-category-diagnostic">
        <button type="button" className="admin-secondary" disabled={busy || testCategoryCheck.state === "loading"} onClick={checkTestCategory}>{testCategoryCheck.state === "loading" ? "\u062f\u0631 \u062d\u0627\u0644 \u0628\u0631\u0631\u0633\u06cc..." : "\u0628\u0631\u0631\u0633\u06cc \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0622\u0632\u0645\u0627\u06cc\u0634\u06cc"}</button>
        {testCategoryCheck.state === "loading" && <p role="status">\u062f\u0631 \u062d\u0627\u0644 \u062e\u0648\u0627\u0646\u062f\u0646 \u0641\u0642\u0637\u200c\u062e\u0648\u0627\u0646\u062f\u0646\u06cc \u0627\u0632 Supabase...</p>}
        {testCategoryCheck.state === "not_found" && <p className="admin-help" role="status">\u0627\u06cc\u0646 \u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u062f\u0631 \u062c\u062f\u0648\u0644 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f</p>}
        {testCategoryCheck.state === "found" && <dl className="admin-category-diagnostic-results">{testCategoryCheck.rows.map((row) => <div key={row.id}>
          <dt>{row.name_fa || row.name_en || row.id}</dt>
          <dd>{"\u0634\u0646\u0627\u0633\u0647"}: <code dir="ltr">{row.id}</code></dd>
          <dd>{"\u0646\u0627\u0645 \u0641\u0627\u0631\u0633\u06cc"}: {row.name_fa || "\u062e\u0627\u0644\u06cc"}</dd>
          <dd>{"\u0646\u0627\u0645 \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc"}: {row.name_en || "\u062e\u0627\u0644\u06cc"}</dd>
          <dd>slug: <code dir="ltr">{row.slug || "\u062e\u0627\u0644\u06cc"}</code></dd>
          <dd>{"\u0648\u0636\u0639\u06cc\u062a"}: {row.active ? "\u0641\u0639\u0627\u0644" : "\u063a\u06cc\u0631\u0641\u0639\u0627\u0644"}</dd>
        </div>)}</dl>}
        {testCategoryCheck.state === "error" && <p className="admin-error" role="alert">{"\u0628\u0631\u0631\u0633\u06cc \u0646\u0627\u0645\u0648\u0641\u0642 \u0634\u062f"} ({testCategoryCheck.status ?? "HTTP \u0646\u0627\u0645\u0634\u062e\u0635"}): {testCategoryCheck.message}</p>}
      </div>}
      <div className="admin-product-list">{catalog.categories.map((category) => <article key={category.id} className="admin-product-row"><div><strong>{categoryName(category)}</strong><span>{category.parent_id ? "\u21b3 " : ""}{category.id}{" \u00b7 "}{category.active ? "\u0641\u0639\u0627\u0644" : "\u063a\u06cc\u0631\u0641\u0639\u0627\u0644"}</span></div>{catalog.permissions?.["categories.manage"] && <div className="admin-row-actions"><button type="button" disabled={busy} onClick={() => categoryEdit(category)}>{"\u0648\u06cc\u0631\u0627\u06cc\u0634"}</button><button type="button" disabled={busy} onClick={() => toggleCategory(category)}>{category.active ? "\u063a\u06cc\u0631\u0641\u0639\u0627\u0644 \u06a9\u0631\u062f\u0646" : "\u0641\u0639\u0627\u0644 \u06a9\u0631\u062f\u0646"}</button></div>}</article>)}</div>

    </section>}

    {tab === "orders" && <section className="admin-panel">
      <h2>{t.orders} ({catalog.orders?.length || 0})</h2>
      {!catalog.orders?.length && <p className="admin-help">{t.noOrders}</p>}
      <div className="admin-product-list">{(catalog.orders || []).map((order) => <article key={order.id} className="admin-order-row admin-panel">
        <div className="admin-section-heading"><h3>{t.orderNumber} #{order.order_number}</h3><span>{t.orderStatuses[order.status] || t.unknownStatus} · {order.total_amount} {order.currency}</span></div>
        <p>{order.customer_name} · {order.customer_phone} · {order.customer_province} {order.customer_district}</p>
        <p>{order.customer_address}</p>
        <ul>{(order.items || []).map((item) => <li key={item.id}>{fa ? item.product_name_fa_snapshot || t.unnamedProduct : item.product_name_en_snapshot || t.unnamedProduct} {item.variant_label_snapshot || ""} × {item.quantity} — {item.line_total} {item.currency}</li>)}</ul>
        <p>{t.payment}: {t.paymentStatuses[order.payment_status || "unpaid"] || t.unknownStatus} · {t.fulfillment}: {t.fulfillmentStatuses[order.fulfillment_status || "unfulfilled"] || t.unknownStatus}</p>
        <div className="admin-row-actions">
          {catalog.permissions?.["orders.manage"] && order.status === "pending" && <button type="button" disabled={busy} onClick={() => changeOrder(order, "confirmed")}>{t.confirmOrder}</button>}
          {catalog.permissions?.["orders.manage"] && order.status === "confirmed" && <button type="button" disabled={busy} onClick={() => changeOrder(order, "processing")}>{t.startProcessing}</button>}
          {catalog.permissions?.["orders.manage"] && order.status === "processing" && <button type="button" disabled={busy} onClick={() => changeOrder(order, "fulfilled")}>{t.markFulfilled}</button>}
          {catalog.permissions?.["orders.manage"] && !["fulfilled", "cancelled", "rejected"].includes(order.status) && <button type="button" className="danger" disabled={busy} onClick={() => changeOrder(order, "cancelled")}>{t.cancelOrder}</button>}
          {catalog.permissions?.["orders.manage"] && <><AdminSelect ariaLabel={t.paymentStatus} dir={fa ? "rtl" : "ltr"} value={order.payment_status || "unpaid"} disabled={busy} onChange={(event) => run(() => updateOrderTracking(order.id, { payment_status: event.target.value, fulfillment_status: order.fulfillment_status || "unfulfilled" }))} options={Object.entries(t.paymentStatuses).map(([value, label]) => ({ value, label }))} />
          <AdminSelect ariaLabel={t.fulfillmentStatus} dir={fa ? "rtl" : "ltr"} value={order.fulfillment_status || "unfulfilled"} disabled={busy} onChange={(event) => run(() => updateOrderTracking(order.id, { payment_status: order.payment_status || "unpaid", fulfillment_status: event.target.value }))} options={Object.entries(t.fulfillmentStatuses).map(([value, label]) => ({ value, label }))} /></>}
        </div>
      </article>)}</div>
    </section>}

    {tab === "settings" && <div className="admin-overview">{catalog.permissions?.["settings.manage"] && <form className="admin-panel admin-form" onSubmit={saveSettings}>
      <h2>{t.settings}</h2><fieldset className="admin-form-grid admin-fieldset" disabled={busy}>
        <label>{t.whatsapp}<input required type="tel" inputMode="tel" value={settingsForm.whatsapp} onChange={(event) => setSettingsForm((current) => ({ ...current, whatsapp: event.target.value }))} /></label>
        <label>{t.contactEmail}<input type="email" value={settingsForm.contact_email} onChange={(event) => setSettingsForm((current) => ({ ...current, contact_email: event.target.value }))} /></label>
        <label>{t.contactPhone}<input type="tel" value={settingsForm.contact_phone} onChange={(event) => setSettingsForm((current) => ({ ...current, contact_phone: event.target.value }))} /></label>
        <label>{t.heroImage}<input type="url" value={settingsForm.hero_image} onChange={(event) => setSettingsForm((current) => ({ ...current, hero_image: event.target.value }))} /></label>
        <label>{t.currency}<input value={settingsForm.currency} onChange={(event) => setSettingsForm((current) => ({ ...current, currency: event.target.value.toUpperCase() }))} /></label>
        <label className="admin-check"><input type="checkbox" checked={settingsForm.accepting_orders} onChange={(event) => setSettingsForm((current) => ({ ...current, accepting_orders: event.target.checked }))} />{t.storeOpen}</label>
      </fieldset><div className="admin-form-actions"><button className="admin-primary" disabled={busy}><Save size={16} />{busy ? t.working : t.saveSettings}</button></div>
    </form>}
      {catalog.adminRoles && <section className="admin-panel admin-form"><h2>{t.rolesTitle}</h2><p className="admin-help">{t.rolesHelp}</p>
        <fieldset className="admin-form-grid admin-fieldset" disabled={busy}><label>{t.authUserId}<input value={adminUserId} onChange={(event) => setAdminUserId(event.target.value)} /></label><label>{t.role}<AdminSelect ariaLabel={t.role} dir={fa ? "rtl" : "ltr"} value={adminRoleKey} disabled={busy} onChange={(event) => setAdminRoleKey(event.target.value)} options={Object.entries(t.roles).map(([value, label]) => ({ value, label }))} /></label></fieldset>
        <button type="button" className="admin-primary" disabled={busy || !adminUserId.trim()} onClick={() => run(() => grantAdminRole(adminUserId.trim(), adminRoleKey))}>{busy ? t.working : t.grantRole}</button>
        <div className="admin-product-list">{catalog.adminRoles.filter((role) => !role.revoked_at).map((role) => <article className="admin-product-row" key={role.user_id + role.role_key + role.granted_at}><div><strong>{roleLabel(role.role_key)}</strong><span>{role.user_id}</span></div>{role.role_key !== "store_owner" && <button type="button" className="danger" disabled={busy} onClick={() => { if (window.confirm(t.confirmRevokeRole)) run(() => revokeAdminRole(role.user_id, role.role_key)); }}>{t.revokeRole}</button>}</article>)}</div>
      </section>}
    </div>}
  </main>;
}
