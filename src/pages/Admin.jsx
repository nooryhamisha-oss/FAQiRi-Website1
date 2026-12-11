import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, ImagePlus, LogOut, Plus, Save, Trash2, X } from "lucide-react";
import { useSite } from "../site/SiteContext.jsx";
import { ADMIN_UI } from "../shop/ui-i18n.js";
import { normalizeNumber } from "../shop/whatsapp.js";
import {
  deleteProduct, fetchAdminCatalog, getAdminSession, isSupabaseConfigured,
  removeProductImage, saveCategory, saveProduct, saveStoreSettings, setProductStatus,
  signInAdmin, signOut, uploadProductImage,
} from "../shop/supabase.js";
import "../components/shop/admin.css";

const emptyProduct = () => ({
  legacyId: "", dbId: "", slug: "", category_id: "electronics", name_en: "", name_fa: "",
  short_description_en: "", short_description_fa: "", description_en: "", description_fa: "",
  price: "", old_price: "", price_type_en: "", price_type_fa: "", minimum_quantity: 1,
  dealQty: "", dealPrice: "", specificationsText: "{}", variantsText: "[]", images: [],
  in_stock: true, status: "active", featured: false, badge: "", sort_order: 0,
});

function productForm(product) {
  if (!product) return emptyProduct();
  return {
    ...emptyProduct(), dbId: product.dbId, legacyId: product.legacyId ?? "", slug: product.slug || "",
    category_id: product.cat, name_en: product.name?.en || "", name_fa: product.name?.fa || "",
    short_description_en: product.shortDescription?.en || "", short_description_fa: product.shortDescription?.fa || "",
    description_en: product.desc?.en || "", description_fa: product.desc?.fa || "",
    price: product.price, old_price: product.old ?? "", price_type_en: product.note?.en || "", price_type_fa: product.note?.fa || "",
    minimum_quantity: product.minQty || 1, dealQty: product.deal?.qty || "", dealPrice: product.deal?.price || "",
    specificationsText: JSON.stringify(product.specifications || {}, null, 2), variantsText: JSON.stringify(product.variants || [], null, 2),
    images: product.images || [], in_stock: product.inStock, status: product.status || "active",
    featured: product.featured, badge: product.badge || "", sort_order: product.sort_order || 0,
  };
}

function formRecord(form) {
  let specifications;
  let variants;
  try { specifications = JSON.parse(form.specificationsText || "{}"); } catch { throw new Error("specifications_json"); }
  try { variants = JSON.parse(form.variantsText || "[]"); } catch { throw new Error("variants_json"); }
  if (!specifications || Array.isArray(specifications) || typeof specifications !== "object") throw new Error("specifications_json");
  if (!Array.isArray(variants)) throw new Error("variants_json");
  const slug = (form.slug || form.name_en).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `product-${Date.now()}`;
  return {
    dbId: form.dbId, legacy_id: form.legacyId || null, slug, category_id: form.category_id,
    name_en: form.name_en, name_fa: form.name_fa, short_description_en: form.short_description_en,
    short_description_fa: form.short_description_fa, description_en: form.description_en,
    description_fa: form.description_fa, price_type_en: form.price_type_en, price_type_fa: form.price_type_fa,
    price: form.price, old_price: form.old_price, minimum_quantity: form.minimum_quantity,
    dealQty: form.dealQty, dealPrice: form.dealPrice, specifications, variants, images: form.images,
    in_stock: form.in_stock, status: form.status, featured: form.featured, badge: form.badge, sort_order: form.sort_order,
  };
}

export default function Admin() {
  const { lang, dark } = useSite();
  const fa = lang === "fa";
  const t = ADMIN_UI[fa ? "fa" : "en"];
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("overview");
  const [catalog, setCatalog] = useState({ products: [], categories: [], settings: {} });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [settingsForm, setSettingsForm] = useState({ whatsapp: "", contact_email: "", contact_phone: "", hero_image: "", currency: "AFN", accepting_orders: true, public_settings: {} });
  const [categoryForm, setCategoryForm] = useState({ id: "", slug: "", name_en: "", name_fa: "", icon: "image", sort_order: 0, active: true });
  const [categoryEditing, setCategoryEditing] = useState("");

  const reload = useCallback(async () => {
    const next = await fetchAdminCatalog();
    setCatalog(next);
    setSettingsForm({
      whatsapp: next.settings.whatsapp || "", contact_email: next.settings.contact_email || "",
      contact_phone: next.settings.contact_phone || "", hero_image: next.settings.hero_image || "",
      currency: next.settings.currency || "AFN", accepting_orders: next.settings.accepting_orders !== false,
      public_settings: next.settings.public_settings || {},
    });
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
    all: catalog.products.length,
    active: catalog.products.filter((product) => product.status === "active").length,
    out: catalog.products.filter((product) => product.status === "active" && !product.inStock).length,
    categories: catalog.categories.filter((category) => category.active).length,
  }), [catalog]);

  const run = async (operation) => {
    setBusy(true); setError(""); setNotice("");
    try {
      await operation();
      setNotice(t.saveSuccess);
      await reload();
    } catch (cause) {
      setError(cause.message === "invalid_image" ? t.invalidImage : cause.message === "specifications_json" || cause.message === "variants_json" ? "Invalid JSON in specifications or variants." : t.loadError);
    } finally { setBusy(false); }
  };

  const handleLogin = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const next = await signInAdmin(email.trim(), password);
      setSession(next); setPassword(""); await reload();
    } catch (cause) {
      setError(cause.message === "not_store_admin" ? t.denied : t.loginError);
    } finally { setBusy(false); }
  };

  const logout = async () => { await signOut(); setSession(null); setCatalog({ products: [], categories: [], settings: {} }); };
  const editProduct = (product = null) => { setEditing(product?.dbId || "new"); setForm(productForm(product)); setTab("products"); setError(""); };
  const updateForm = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const submitProduct = async (event) => {
    event.preventDefault();
    const record = formRecord(form);
    if (!record.name_en.trim() || !record.category_id || !Number.isFinite(Number(record.price)) || Number(record.price) < 0) { setError(t.required); return; }
    await run(async () => { await saveProduct(record); setEditing(null); setForm(emptyProduct()); });
  };

  const addImages = async (event) => {
    const files = [...event.target.files || []]; event.target.value = "";
    if (!files.length) return;
    await run(async () => {
      const added = [];
      for (const file of files) added.push(await uploadProductImage(file, form.dbId || form.legacyId || form.slug || form.name_en));
      setForm((current) => ({ ...current, images: [...current.images, ...added] }));
    });
  };

  const removeImage = async (index) => {
    if (!window.confirm(t.confirmRemoveImage)) return;
    const image = form.images[index];
    await run(async () => {
      if (image?.path) await removeProductImage(image.path);
      setForm((current) => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }));
    });
  };

  const shiftImage = (index, delta) => setForm((current) => {
    const target = index + delta;
    if (target < 0 || target >= current.images.length) return current;
    const images = [...current.images]; [images[index], images[target]] = [images[target], images[index]];
    return { ...current, images };
  });

  const saveSettings = async (event) => {
    event.preventDefault();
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
    if (!categoryForm.id.trim() || !categoryForm.name_en.trim()) { setError(t.required); return; }
    await run(async () => {
      await saveCategory({ ...categoryForm, originalId: categoryEditing || undefined, slug: categoryForm.slug || categoryForm.id });
      setCategoryEditing(""); setCategoryForm({ id: "", slug: "", name_en: "", name_fa: "", icon: "image", sort_order: 0, active: true });
    });
  };

  const categoryEdit = (category) => {
    setCategoryEditing(category.id);
    setCategoryForm({ ...category, originalId: category.id });
  };

  const changeStatus = (product, status) => {
    const confirmation = status === "archived" ? t.confirmArchive : t.confirmDelete;
    if (!window.confirm(confirmation)) return;
    run(() => setProductStatus(product, status));
  };

  const removeProduct = (product) => {
    if (!window.confirm(t.confirmDelete)) return;
    run(() => deleteProduct(product));
  };

  if (!isSupabaseConfigured) return <main className={`admin-page${dark ? " dark" : ""}`} dir={fa ? "rtl" : "ltr"}>
    <section className="admin-setup"><h1>{t.title}</h1><p>{t.setup}</p><code>VITE_SUPABASE_URL<br />VITE_SUPABASE_ANON_KEY</code></section>
  </main>;

  if (booting) return <main className={`admin-page${dark ? " dark" : ""}`} dir={fa ? "rtl" : "ltr"}><p className="admin-loading">{t.loading}</p></main>;

  if (!session) return <main className={`admin-page${dark ? " dark" : ""}`} dir={fa ? "rtl" : "ltr"}>
    <form className="admin-login" onSubmit={handleLogin}>
      <p className="admin-kicker">FAQiRi</p><h1>{t.login}</h1>
      <label>{t.email}<input type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>{t.password}<input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="admin-primary" disabled={busy}>{busy ? t.loading : t.signIn}</button>
    </form>
  </main>;

  return <main className={`admin-page${dark ? " dark" : ""}`} dir={fa ? "rtl" : "ltr"}>
    <header className="admin-header"><div><p className="admin-kicker">FAQiRi / ADMIN</p><h1>{t.title}</h1><p>{t.subtitle}</p></div><button type="button" className="admin-logout" onClick={logout}><LogOut size={16} />{t.signOut}</button></header>
    <nav className="admin-tabs" aria-label={t.title}>
      {[["overview", t.overview], ["products", t.products], ["categories", t.categories], ["settings", t.settings]].map(([id, label]) => <button key={id} type="button" className={tab === id ? "active" : ""} onClick={() => { setTab(id); setEditing(null); }}>{label}</button>)}
    </nav>
    {error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-success" role="status"><Check size={16} />{notice}</p>}

    {tab === "overview" && <section className="admin-overview">
      <div className="admin-stat-grid">{[[t.totalProducts, counts.all], [t.activeProducts, counts.active], [t.unavailableProducts, counts.out], [t.categories, counts.categories]].map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
      <div className="admin-panel"><h2>{t.recent}</h2><div className="admin-table-wrap"><table><thead><tr><th>{t.nameEn}</th><th>{t.category}</th><th>{t.price}</th><th>{t.status}</th></tr></thead><tbody>{[...catalog.products].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).slice(0, 8).map((product) => <tr key={product.dbId}><td>{product.name.en}</td><td>{product.cat}</td><td>{product.price} AFN</td><td>{product.status}</td></tr>)}</tbody></table></div></div>
    </section>}

    {tab === "products" && <section className="admin-panel">
      {!editing ? <>
        <div className="admin-section-heading"><h2>{t.products} ({catalog.products.length})</h2><button type="button" className="admin-primary" onClick={() => editProduct()}><Plus size={16} />{t.addProduct}</button></div>
        <div className="admin-product-list">{catalog.products.map((product) => <article key={product.dbId} className="admin-product-row">
          <div><strong>{product.name.en}</strong><span>{product.legacyId ? `#${product.legacyId} · ` : ""}{product.cat} · {product.price} AFN{product.translationReviewRequired ? ` · ${t.translationReview}` : ""}</span></div>
          <div className="admin-row-actions"><button type="button" onClick={() => editProduct(product)}>{t.edit}</button><button type="button" onClick={() => changeStatus(product, product.status === "archived" ? "active" : "archived")}>{product.status === "archived" ? t.active : t.archive}</button><button type="button" className="danger" onClick={() => removeProduct(product)} aria-label={`${t.delete}: ${product.name.en}`}><Trash2 size={16} /></button></div>
        </article>)}</div>
      </> : <form className="admin-form" onSubmit={submitProduct}>
        <div className="admin-section-heading"><h2>{editing === "new" ? t.addProduct : `${t.edit}: ${form.name_en}`}</h2><button type="button" className="admin-secondary" onClick={() => setEditing(null)}><X size={16} />{t.cancel}</button></div>
        <div className="admin-form-grid">
          <label>{t.id}<input value={form.legacyId} disabled placeholder="New product uses a stable UUID" /></label>
          <label>{t.slug}<input value={form.slug} onChange={updateForm("slug")} /></label>
          <label>{t.category}<select value={form.category_id} onChange={updateForm("category_id")}>{catalog.categories.filter((category) => category.active || category.id === form.category_id).map((category) => <option key={category.id} value={category.id}>{category.name_en}</option>)}</select></label>
          <label>{t.nameEn}<input required value={form.name_en} onChange={updateForm("name_en")} /></label>
          <label>{t.nameFa}<input value={form.name_fa} onChange={updateForm("name_fa")} /></label>
          <label>{t.price}<input required min="0" type="number" step="0.01" value={form.price} onChange={updateForm("price")} /></label>
          <label>{t.oldPrice}<input min="0" type="number" step="0.01" value={form.old_price} onChange={updateForm("old_price")} /></label>
          <label>{t.priceTypeEn}<input value={form.price_type_en} onChange={updateForm("price_type_en")} /></label>
          <label>{t.priceTypeFa}<input value={form.price_type_fa} onChange={updateForm("price_type_fa")} /></label>
          <label>{t.minQty}<input required min="1" type="number" value={form.minimum_quantity} onChange={updateForm("minimum_quantity")} /></label>
          <label>{t.dealQty}<input min="2" type="number" value={form.dealQty} onChange={updateForm("dealQty")} /></label>
          <label>{t.dealPrice}<input min="0" type="number" step="0.01" value={form.dealPrice} onChange={updateForm("dealPrice")} /></label>
          <label>{t.shortEn}<textarea value={form.short_description_en} onChange={updateForm("short_description_en")} rows="2" /></label>
          <label>{t.shortFa}<textarea value={form.short_description_fa} onChange={updateForm("short_description_fa")} rows="2" /></label>
          <label>{t.descriptionEn}<textarea value={form.description_en} onChange={updateForm("description_en")} rows="5" /></label>
          <label>{t.descriptionFa}<textarea value={form.description_fa} onChange={updateForm("description_fa")} rows="5" /></label>
          <label>{t.specs}<textarea value={form.specificationsText} onChange={updateForm("specificationsText")} rows="5" /></label>
          <label>{t.variants}<textarea value={form.variantsText} onChange={updateForm("variantsText")} rows="5" /></label>
          <label>{t.status}<select value={form.status} onChange={updateForm("status")}><option value="active">{t.active}</option><option value="archived">{t.archived}</option></select></label>
          <label>{t.order}<input type="number" value={form.sort_order} onChange={updateForm("sort_order")} /></label>
          <label className="admin-check"><input type="checkbox" checked={form.in_stock} onChange={updateForm("in_stock")} />{t.inStock}</label>
          <label className="admin-check"><input type="checkbox" checked={form.featured} onChange={updateForm("featured")} />{t.featured}</label>
        </div>
        <section className="admin-images"><div className="admin-section-heading"><h3>{t.images}</h3><label className="admin-upload"><ImagePlus size={16} />{t.upload}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={addImages} /></label></div>
          <div className="admin-image-grid">{form.images.map((image, index) => <article key={image.path || image.url || index}><img src={typeof image === "string" ? image : image.url} alt={image.alt || `${t.images} ${index + 1}`} /><div><button type="button" onClick={() => shiftImage(index, -1)} disabled={index === 0} aria-label={t.moveUp}><ChevronUp size={16} /></button><button type="button" onClick={() => shiftImage(index, 1)} disabled={index === form.images.length - 1} aria-label={t.moveDown}><ChevronDown size={16} /></button><button type="button" className="danger" onClick={() => removeImage(index)} aria-label={t.remove}><Trash2 size={15} /></button></div></article>)}</div>
        </section>
        {form.legacyId && <p className="admin-help">{t.categoriesHelp} · {t.id} {form.legacyId} is immutable.</p>}
        <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={() => setEditing(null)}>{t.cancel}</button><button type="submit" className="admin-primary" disabled={busy}><Save size={16} />{busy ? t.loading : t.save}</button></div>
      </form>}
    </section>}

    {tab === "categories" && <section className="admin-panel">
      <div className="admin-section-heading"><h2>{t.categories}</h2><button type="button" className="admin-secondary" onClick={() => { setCategoryEditing(""); setCategoryForm({ id: "", slug: "", name_en: "", name_fa: "", icon: "image", sort_order: 0, active: true }); }}>{t.addCategory}</button></div><p className="admin-help">{t.categoriesHelp}</p>
      <div className="admin-product-list">{catalog.categories.map((category) => <article key={category.id} className="admin-product-row"><div><strong>{category.name_en}</strong><span>{category.id} · {category.active ? t.enabled : t.archived}</span></div><button type="button" onClick={() => categoryEdit(category)}>{t.edit}</button></article>)}</div>
      <form className="admin-form" onSubmit={saveCategoryForm}><h3>{categoryEditing ? t.edit : t.addCategory}</h3><div className="admin-form-grid">
        <label>{t.categoryId}<input required disabled={Boolean(categoryEditing)} value={categoryForm.id} onChange={(event) => setCategoryForm((current) => ({ ...current, id: event.target.value, slug: current.slug || event.target.value }))} /></label>
        <label>{t.categoryEn}<input required value={categoryForm.name_en} onChange={(event) => setCategoryForm((current) => ({ ...current, name_en: event.target.value }))} /></label>
        <label>{t.categoryFa}<input value={categoryForm.name_fa || ""} onChange={(event) => setCategoryForm((current) => ({ ...current, name_fa: event.target.value }))} /></label>
        <label>{t.icon}<input value={categoryForm.icon} onChange={(event) => setCategoryForm((current) => ({ ...current, icon: event.target.value }))} /></label>
        <label>{t.order}<input type="number" value={categoryForm.sort_order} onChange={(event) => setCategoryForm((current) => ({ ...current, sort_order: event.target.value }))} /></label>
        <label>{t.status}<select value={categoryForm.active ? "active" : "inactive"} onChange={(event) => setCategoryForm((current) => ({ ...current, active: event.target.value === "active" }))}><option value="active">{t.enabled}</option><option value="inactive">{t.archived}</option></select></label>
      </div><div className="admin-form-actions"><button className="admin-primary" disabled={busy}><Save size={16} />{t.save}</button></div></form>
    </section>}

    {tab === "settings" && <form className="admin-panel admin-form" onSubmit={saveSettings}>
      <h2>{t.settings}</h2><div className="admin-form-grid">
        <label>{t.whatsapp}<input required type="tel" inputMode="tel" value={settingsForm.whatsapp} onChange={(event) => setSettingsForm((current) => ({ ...current, whatsapp: event.target.value }))} /></label>
        <label>{t.contactEmail}<input type="email" value={settingsForm.contact_email} onChange={(event) => setSettingsForm((current) => ({ ...current, contact_email: event.target.value }))} /></label>
        <label>{t.contactPhone}<input type="tel" value={settingsForm.contact_phone} onChange={(event) => setSettingsForm((current) => ({ ...current, contact_phone: event.target.value }))} /></label>
        <label>{t.heroImage}<input type="url" value={settingsForm.hero_image} onChange={(event) => setSettingsForm((current) => ({ ...current, hero_image: event.target.value }))} /></label>
        <label>{t.currency}<input value={settingsForm.currency} onChange={(event) => setSettingsForm((current) => ({ ...current, currency: event.target.value.toUpperCase() }))} /></label>
        <label className="admin-check"><input type="checkbox" checked={settingsForm.accepting_orders} onChange={(event) => setSettingsForm((current) => ({ ...current, accepting_orders: event.target.checked }))} />{t.storeOpen}</label>
      </div><div className="admin-form-actions"><button className="admin-primary" disabled={busy}><Save size={16} />{t.saveSettings}</button></div>
    </form>}
  </main>;
}
