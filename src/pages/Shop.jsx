import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Search, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { SHOP_UI } from "../shop/ui-i18n.js";
import Icon from "../components/shop/Icon.jsx";
import ProductCard from "../components/shop/ProductCard.jsx";
import { ShopRuntime, useShop } from "../components/shop/ShopRuntime.jsx";

const PAGE = 12;
const BROWSE_KEY = "faqiri-shop-browse";
const SHOP_HERO_IMAGE = "/images/heroes/emerald-shop-hero.png";
const SHOP_HERO_MOBILE_IMAGE = "/images/heroes/shop-hero-mobile.png";
const CATEGORY_HEADING_FA = "\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc\u200c\u0647\u0627";
const CATEGORY_NAMES_FA = {
  electronics: "\u0627\u0644\u06a9\u062a\u0631\u0648\u0646\u06cc\u06a9 \u0648 \u0644\u0648\u0627\u0632\u0645 \u0628\u0631\u0642\u06cc",
  care: "\u0645\u0631\u0627\u0642\u0628\u062a\u060c \u0637\u0628\u06cc \u0648 \u0648\u0631\u0632\u0634\u06cc",
  decor: "\u0648\u0633\u0627\u06cc\u0644 \u062a\u0632\u0626\u06cc\u0646\u06cc",
  beauty: "\u0632\u06cc\u0628\u0627\u06cc\u06cc \u0648 \u0628\u0647\u062f\u0627\u0634\u062a",
  home: "\u062e\u0627\u0646\u0647 \u0648 \u0645\u062a\u0641\u0631\u0642\u0647",
};

function readBrowseState() {
  try {
    return JSON.parse(sessionStorage.getItem(BROWSE_KEY)) || {};
  } catch {
    return {};
  }
}

function ShopPage() {
  const { t: baseText, lang, num, money, products, categories, catalogError, catalogLoading, catalogIsStale, retryCatalog, q, setQ, onOpen, onOrder } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  const t = { ...baseText, ...SHOP_UI[lang === "fa" ? "fa" : "en"] };
  const saved = useRef(readBrowseState()).current;
  const [sort, setSort] = useState(() => saved.sort || "default");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [page, setPage] = useState(() => saved.page || 1);
  const [category, setCategory] = useState(() => new URLSearchParams(location.search).get("category") || saved.category || "all");
  const searchRef = useRef(null);
  const sortMenuRef = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (location.hash !== "#products") return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("products")?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(location.search).get("category");
    if (!requestedCategory) return;
    setCategory(requestedCategory);
    setPage(1);
    setQ("");
  }, [location.search, setQ]);

  const query = q.trim().toLocaleLowerCase(lang === "fa" ? "fa-AF" : "en-US");

  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      const name = `${product.name?.en || ""} ${product.name?.fa || ""}`.toLocaleLowerCase();
      return !query || name.includes(query);
    });
    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "newest" && result.every((product) => product.createdAt)) {
      result = [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    if (category !== "all") result = result.filter((product) => String(product.cat) === String(category));
    return result;
  }, [products, query, sort, category]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setPage(1);
  }, [query, sort, category]);
  useEffect(() => {
    try {
      sessionStorage.setItem(BROWSE_KEY, JSON.stringify({ sort, page, category }));
    } catch {
      // Browsing continues normally when session storage is unavailable.
    }
  }, [sort, page, category]);

  useEffect(() => {
    if (!sortMenuOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!sortMenuRef.current?.contains(event.target)) setSortMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSortMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [sortMenuOpen]);

  const categoryOptions = useMemo(() => {
    const available = categories?.length ? categories : [...new Set(products.map((product) => product.cat))].map((id) => ({ id }));
    return [
      { id: "all", label: t.allProducts, count: products.length },
      ...available.map((item) => ({
        id: item.id,
        label: item.name?.[lang] || (lang === "fa" ? CATEGORY_NAMES_FA[item.id] : t.categoryNames[item.id]) || item.id,
        count: products.filter((product) => String(product.cat) === String(item.id)).length,
      })),
    ];
  }, [categories, lang, products, t.allProducts, t.categoryNames]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const currentPage = Math.min(page, pages);
  const slice = filtered.slice((currentPage - 1) * PAGE, currentPage * PAGE);
  const first = filtered.length ? (currentPage - 1) * PAGE + 1 : 0;
  const last = Math.min(currentPage * PAGE, filtered.length);
  const sortOptions = [
    { value: "default", label: t.recommended },
    { value: "low", label: t.low },
    { value: "high", label: t.high },
    ...(products.length > 0 && products.every((product) => product.createdAt) ? [{ value: "newest", label: t.newest }] : []),
  ];
  const selectedSortLabel = sortOptions.find((option) => option.value === sort)?.label || t.recommended;
  return (
    <div className="shop-page">
      <section className="shop-hero has-image" style={{ "--shop-hero-image": `url("${SHOP_HERO_IMAGE}")`, "--shop-hero-mobile-image": `url("${SHOP_HERO_MOBILE_IMAGE}")` }}>
        <div className="shop-hero-content">
          <h1>{t.heroTLines ? t.heroTLines.map((line, index) => <span className="shop-hero-title-line" key={index}>{line}</span>) : t.heroT}</h1>
          <p>{t.heroS}</p>
          <a className="shop-hero-action" href="#products">{t.shopNow}<Icon n="right" s={16} /></a>
        </div>
      </section>

      <section className="shop-browse" id="products" aria-label={t.shop}>
        {location.state?.fromAssistant && <button type="button" className="shop-assistant-back" onClick={() => navigate(-1)}>
          <ArrowLeft aria-hidden="true" size={16} className={lang === "fa" ? "rotate-180" : ""} />
          {lang === "fa" ? "بازگشت به دستیار هوشمند" : "Back to assistant"}
        </button>}
        {catalogLoading && <p className="shop-data-warning" role="status">{lang === "fa" ? "در حال بارگذاری کاتالوگ فروشگاه…" : "Loading the store catalog…"}</p>}
        {catalogError && <p className="shop-data-warning" role="alert">
          {catalogIsStale
            ? (lang === "fa" ? "اطلاعات ذخیره‌شده نمایش داده می‌شود؛ اتصال برای دریافت تغییرات تازه برقرار نشد." : "Showing the last saved catalog. Could not connect to refresh it.")
            : catalogError === "rpc"
            ? (lang === "fa" ? "تابع دریافت کاتالوگ در Supabase پیدا نشد یا در دسترس نیست." : "The Supabase catalog function was not found or is unavailable.")
            : catalogError === "response"
            ? (lang === "fa" ? "پاسخ کاتالوگ از Supabase قابل‌خواندن نبود." : "Supabase returned an unreadable catalog response.")
            : catalogError === "access"
            ? (lang === "fa" ? "دسترسی کاتالوگ از طرف Supabase رد شد. مجوز RPC عمومی و تنظیمات RLS را بررسی کنید." : "Supabase denied catalog access. Check the public catalog RPC grant and RLS configuration.")
            : (lang === "fa" ? "ارتباط با Supabase برقرار نشد. اتصال شبکه و تنظیمات پروژه را بررسی کنید." : "Could not connect to the Supabase catalog. Check the network and project configuration.")}
          <button type="button" className="shop-reset" onClick={retryCatalog}>{lang === "fa" ? "تلاش دوباره" : "Try again"}</button>
        </p>}
        <div className="shop-toolbar">
          <label className="shop-search">
            <Search aria-hidden="true" size={18} />
            <input ref={searchRef} value={q} onChange={(event) => setQ(event.target.value)} placeholder={t.search} aria-label={t.search} />
            {q && <button type="button" onClick={() => setQ("")} aria-label={t.clearSearch}><X size={17} /></button>}
          </label>
          <div className="shop-toolbar-actions">
            <span className="shop-result-count">{t.showing(`${num(first)}–${num(last)}`, num(filtered.length))}</span>
            <div className="shop-sort"><span>{t.sort}</span>
              <div className="shop-sort-control" ref={sortMenuRef}>
                <button type="button" className="shop-sort-trigger" aria-label={t.sort} aria-haspopup="menu" aria-expanded={sortMenuOpen} onClick={() => setSortMenuOpen((open) => !open)}>
                  <span>{selectedSortLabel}</span><ChevronDown aria-hidden="true" size={15} />
                </button>
                {sortMenuOpen && <div className="shop-sort-menu" role="menu" aria-label={t.sort}>
                  {sortOptions.map((option) => <button key={option.value} type="button" role="menuitemradio" aria-checked={sort === option.value} className={sort === option.value ? "selected" : ""} onClick={() => { setSort(option.value); setSortMenuOpen(false); }}>
                    {option.label}
                  </button>)}
                </div>}
              </div>
            </div>
          </div>
        </div>

        <nav className="shop-category-nav" aria-label={lang === "fa" ? CATEGORY_HEADING_FA : t.categories}>
          <span className="shop-category-heading">{lang === "fa" ? CATEGORY_HEADING_FA : t.categories}</span>
          <div className="shop-category-options">
            {categoryOptions.map((item) => <button key={item.id} type="button" className={String(category) === String(item.id) ? "selected" : ""} onClick={() => setCategory(String(item.id))} aria-pressed={String(category) === String(item.id)}>
              <span>{item.label}</span><small>{num(item.count)}</small>
            </button>)}
          </div>
        </nav>

        <div className="shop-products-area">
            {slice.length === 0 ? <div className="shop-empty"><h2>{catalogLoading ? (lang === "fa" ? "در حال بارگذاری…" : "Loading…") : catalogError ? (lang === "fa" ? "کاتالوگ در دسترس نیست." : "The catalog is unavailable.") : t.noResults}</h2>{!catalogError && !catalogLoading && <button type="button" className="shop-reset" onClick={() => setQ("")}>{t.clearSearch}</button>}</div> :
              <div className="shop-product-grid">
                {slice.map((product) => <ProductCard key={product.id} p={product} {...{ t, lang, num, money, onOpen, onOrder }} />)}
              </div>}
            {pages > 1 && <nav className="shop-pagination" aria-label={t.pagination}>
              <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label={t.previous}><Icon n={lang === "fa" ? "right" : "left"} /></button>
              <span>{t.pageOf(num(currentPage), num(pages))}</span>
              <button type="button" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)} aria-label={t.next}><Icon n={lang === "fa" ? "left" : "right"} /></button>
            </nav>}
        </div>
      </section>
    </div>
  );
}

export default function Shop() {
  return <ShopRuntime><ShopPage /></ShopRuntime>;
}
