import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSite } from "../../site/SiteContext.jsx";
import { minQty } from "../../shop/pricing.js";
import { createOrderIntent, productDetailsPath } from "../../shop/order-intent.js";
import seed from "../../shop/seed.json";
import { CATS } from "../../shop/data.js";
import { fetchPublicCatalog, isSupabaseConfigured, mapSeedProduct } from "../../shop/supabase.js";
import { T } from "../../shop/i18n.js";
import CartDrawer from "./CartDrawer.jsx";
import "./styles.css";
import "./responsive.css";

const ShopContext = createContext(null);
const initialCustomer = { zone: "", name: "", phone: "", province: "", district: "", address: "", notes: "" };

const seedProducts = seed.products.map(mapSeedProduct);

function sameId(left, right) {
  return String(left) === String(right);
}

function matchesVariant(item, variant) {
  return String(item.variant || "") === String(variant || "");
}

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function ShopRuntime({ children, checkoutPage = false }) {
  const navigate = useNavigate();
  const { lang, dark } = useSite();
  const fa = lang === "fa";
  const t = T[fa ? "fa" : "en"];
  const [remoteCatalog, setRemoteCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  const products = remoteCatalog?.products || seedProducts;
  const settings = remoteCatalog?.settings || seed.settings || {};
  const categories = remoteCatalog?.categories?.map((category) => ({
    id: category.id, icon: category.icon, name: { en: category.name_en, fa: category.name_fa || "" },
  })) || CATS;

  const [cart, setCart] = useState(() => load("cart", []));
  const [customer, setCustomer] = useState(() => load("customer", initialCustomer));
  const [q, setQ] = useState(() => load("faqiri-shop-query", ""));
  const [searchOpen, setSearchOpen] = useState(() => load("faqiri-shop-search-open", false));
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let active = true;
    fetchPublicCatalog().then((catalog) => {
      if (!active) return;
      setRemoteCatalog(catalog);
      setCatalogError(false);
    }).catch(() => {
      if (active) setCatalogError(true);
    });
    return () => { active = false; };
  }, []);

  const num = useCallback(
    (value) => Number(value ?? 0).toLocaleString(fa ? "fa-AF" : "en-US"),
    [fa],
  );
  const money = useCallback((value) => `${num(value)} ${t.afn}`, [num, t.afn]);

  useEffect(() => {
    try { localStorage.setItem("cart", JSON.stringify(cart)); } catch { /* Keep the current in-memory cart. */ }
  }, [cart]);
  useEffect(() => {
    try { localStorage.setItem("customer", JSON.stringify(customer)); } catch { /* Keep the current in-memory customer data. */ }
  }, [customer]);
  useEffect(() => {
    try { localStorage.setItem("faqiri-shop-query", JSON.stringify(q)); } catch { /* Search still works for this visit. */ }
  }, [q]);
  useEffect(() => {
    try { localStorage.setItem("faqiri-shop-search-open", JSON.stringify(searchOpen)); } catch { /* Search still works for this visit. */ }
  }, [searchOpen]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const button = document.querySelector('button[aria-label="Search"]');
    if (!button) return undefined;
    const openSearch = () => {
      setSearchOpen(true);
      navigate("/shop");
    };
    button.addEventListener("click", openSearch);
    return () => button.removeEventListener("click", openSearch);
  }, [navigate]);

  const add = useCallback(
    (product, quantity = 1, variant = null) => {
      if (!product?.inStock) return;
      setCart((current) =>
        current.find((item) => sameId(item.id, product.id) && matchesVariant(item, variant))
          ? current.map((item) =>
              sameId(item.id, product.id) && matchesVariant(item, variant) ? { ...item, qty: item.qty + quantity } : item,
            )
          : [...current, { id: product.id, qty: Math.max(quantity, minQty(product)), ...(variant ? { variant } : {}) }],
      );
      setToast(t.added);
      setOpen(true);
    },
    [t.added],
  );

  const setQty = useCallback(
    (id, delta, variant = null) => {
      const product = products.find((item) => sameId(item.id, id) || sameId(item.legacyId, id));
      setCart((current) =>
        current.map((item) =>
          sameId(item.id, id) && matchesVariant(item, variant)
            ? { ...item, qty: Math.max(minQty(product), item.qty + delta) }
            : item,
        ),
      );
    },
    [products],
  );
  const del = useCallback((id, variant = null) => setCart((current) => current.filter((item) => !sameId(item.id, id) || !matchesVariant(item, variant))), []);
  const lines = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((candidate) => sameId(candidate.id, item.id) || sameId(candidate.legacyId, item.id));
          if (product) return { ...item, p: product, unavailable: !product.inStock };
          return {
            ...item,
            unavailable: true,
            p: { id: item.id, missing: true, inStock: false, price: 0, images: [], name: { en: `Unavailable product (${item.id})`, fa: `محصول ناموجود (${item.id})` }, desc: { en: "", fa: "" }, note: { en: "", fa: "" } },
          };
        }),
    [cart, products],
  );
  const onOpen = useCallback((id) => navigate(productDetailsPath(id)), [navigate]);
  const onHome = useCallback(() => navigate("/shop"), [navigate]);
  const orderProduct = useCallback((product) => {
    const intent = createOrderIntent(cart, product);
    if (!intent) return;
    try { localStorage.setItem("cart", JSON.stringify(intent.cart)); } catch { /* Ordering continues with the in-memory cart. */ }
    setCart(intent.cart);
    setOpen(false);
    navigate(intent.path, { state: intent.state });
  }, [cart, navigate]);

  const value = {
    t,
    lang,
    fa,
    num,
    money,
    products,
    categories,
    catalogError,
    catalogConfigured: isSupabaseConfigured,
    settings,
    lines,
    setQty,
    del,
    customer,
    setCustomer,
    q,
    setQ,
    searchOpen,
    setSearchOpen,
    onOpen,
    onHome,
    onAdd: add,
    onOrder: orderProduct,
  };

  return (
    <ShopContext.Provider value={value}>
      <div className="faqiri-store-root" dir={fa ? "rtl" : "ltr"} data-theme={dark ? "dark" : "light"}>
        {children}
        <CartDrawer
          open={checkoutPage || open}
          fullPage={checkoutPage}
          onClose={() => checkoutPage ? navigate("/shop") : setOpen(false)}
          t={t}
          lang={lang}
          num={num}
          money={money}
          lines={lines}
          setQty={setQty}
          del={del}
          customer={customer}
          setCustomer={setCustomer}
          whatsapp={settings.whatsapp}
        />
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopRuntime");
  return context;
}
