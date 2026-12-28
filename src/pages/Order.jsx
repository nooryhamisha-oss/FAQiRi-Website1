import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, MessageCircle, Minus, PackageCheck, Plus, Trash2, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useSite } from "../site/SiteContext.jsx";
import { ShopRuntime, useShop } from "../components/shop/ShopRuntime.jsx";
import ProductImage from "../components/shop/ProductImage.jsx";
import { minQty } from "../shop/pricing.js";
import { AFGHANISTAN_PROVINCES } from "../shop/provinces.js";
import { buildCheckoutMessage, normalizeNumber, waUrl } from "../shop/whatsapp.js";
import { isSupabaseConfigured } from "../shop/supabase.js";
import "./Order.css";

function asciiDigits(value) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function Field({ id, label, required, optional, error, children, fullWidth = false }) {
  return (
    <div className={`order-field${fullWidth ? " order-field--full" : ""}`}>
      <label id={`${id}-label`} htmlFor={id} className="order-label">
        {label} {required ? <span className="order-required">*</span> : null}
        {!required ? <span className="order-optional"> ({optional})</span> : null}
      </label>
      {children}
      {error ? <p id={`${id}-error`} className="order-error" role="alert">{error}</p> : null}
    </div>
  );
}

function OrderPage() {
  const { dark } = useSite();
  const { t, lang, fa, num, money, lines, setQty, del, customer, setCustomer, settings } = useShop();
  const copy = t.order;
  const customerInfo = customer || {};
  const selectedProvince = AFGHANISTAN_PROVINCES.find(
    (province) => province.en === customerInfo.province || province.fa === customerInfo.province,
  );
  const [errors, setErrors] = useState({});
  const [waState, setWaState] = useState("");
  const [waLink, setWaLink] = useState("");
  const [recordState, setRecordState] = useState("");
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [provinceActiveIndex, setProvinceActiveIndex] = useState(Math.max(0, AFGHANISTAN_PROVINCES.indexOf(selectedProvince)));
  const [provinceMenuMaxHeight, setProvinceMenuMaxHeight] = useState(256);
  const [provinceMenuSide, setProvinceMenuSide] = useState("bottom");
  const provincePickerRef = useRef(null);
  const provinceListboxRef = useRef(null);

  const colors = {
    "--order-bg": dark ? "#0B1714" : "#F5F2E9",
    "--order-card": dark ? "#12231E" : "#FFFFFF",
    "--order-input": dark ? "#0B1714" : "#FFFFFF",
    "--order-text": dark ? "#F3F0E8" : "#17352B",
    "--order-muted": dark ? "#A7B5AD" : "#65766D",
    "--order-border": dark ? "#294238" : "#DCE6DC",
    "--order-accent": dark ? "#35B88F" : "#176B50",
    "--order-accent-strong": dark ? "#1E8A67" : "#176B50",
    "--order-accent-soft": dark ? "#1B3029" : "#EBF0E8",
    "--order-danger": dark ? "#FDA4AF" : "#B4233E",
  };

  useEffect(() => {
    if (!provinceOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!provincePickerRef.current?.contains(event.target)) setProvinceOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [provinceOpen]);

  useEffect(() => {
    if (!provinceOpen) return;
    const trigger = document.getElementById("order-province");
    const main = provincePickerRef.current?.closest(".site-main");
    if (!trigger || !main) return;

    const triggerRect = trigger.getBoundingClientRect();
    const mainRect = main.getBoundingClientRect();
    const spaceAbove = Math.max(0, triggerRect.top - mainRect.top - 8);
    const spaceBelow = Math.max(0, mainRect.bottom - triggerRect.bottom - 8);
    const side = spaceBelow < 100 && spaceAbove > spaceBelow ? "top" : "bottom";
    const availableSpace = side === "top" ? spaceAbove : spaceBelow;

    setProvinceMenuSide(side);
    setProvinceMenuMaxHeight(Math.max(80, Math.min(256, Math.floor(availableSpace))));
  }, [provinceOpen]);

  useEffect(() => {
    if (!provinceOpen) return;
    const listbox = provinceListboxRef.current;
    const option = listbox?.querySelector(`#order-province-option-${provinceActiveIndex}`);
    if (!listbox || !option) return;

    const optionTop = option.offsetTop;
    const optionBottom = optionTop + option.offsetHeight;
    if (optionTop < listbox.scrollTop) listbox.scrollTop = optionTop;
    else if (optionBottom > listbox.scrollTop + listbox.clientHeight) {
      listbox.scrollTop = optionBottom - listbox.clientHeight;
    }
  }, [provinceActiveIndex, provinceOpen]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setCustomer((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setWaState("");
    setWaLink("");
    setRecordState("");
  };

  const selectProvince = (province) => {
    setCustomer((current) => ({ ...current, province: province.en }));
    setErrors((current) => ({ ...current, province: undefined }));
    setProvinceActiveIndex(AFGHANISTAN_PROVINCES.indexOf(province));
    setProvinceOpen(false);
    setWaState("");
    setWaLink("");
  };

  const handleProvinceKeyDown = (event) => {
    const currentIndex = selectedProvince ? AFGHANISTAN_PROVINCES.indexOf(selectedProvince) : -1;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setProvinceOpen(true);
      setProvinceActiveIndex((index) => provinceOpen
        ? Math.min(index + 1, AFGHANISTAN_PROVINCES.length - 1)
        : Math.min(currentIndex + 1, AFGHANISTAN_PROVINCES.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setProvinceOpen(true);
      setProvinceActiveIndex((index) => provinceOpen
        ? Math.max(index - 1, 0)
        : (currentIndex > 0 ? currentIndex - 1 : AFGHANISTAN_PROVINCES.length - 1));
    } else if ((event.key === "Enter" || event.key === " ") && !provinceOpen) {
      event.preventDefault();
      setProvinceActiveIndex(Math.max(0, currentIndex));
      setProvinceOpen(true);
    } else if ((event.key === "Enter" || event.key === " ") && provinceOpen) {
      event.preventDefault();
      const province = AFGHANISTAN_PROVINCES[provinceActiveIndex];
      if (province) selectProvince(province);
    } else if (event.key === "Escape" && provinceOpen) {
      event.preventDefault();
      setProvinceOpen(false);
    } else if (event.key === "Home" && provinceOpen) {
      event.preventDefault();
      setProvinceActiveIndex(0);
    } else if (event.key === "End" && provinceOpen) {
      event.preventDefault();
      setProvinceActiveIndex(AFGHANISTAN_PROVINCES.length - 1);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setWaState("");
    setWaLink("");
    setRecordState("");

    const nextErrors = {};
    ["name", "province", "district", "address"].forEach((field) => {
      if (!String(customerInfo[field] || "").trim()) nextErrors[field] = copy.errors.required;
    });

    const province = AFGHANISTAN_PROVINCES.find((item) => item.en === customerInfo.province || item.fa === customerInfo.province);
    if (!province) nextErrors.province = copy.errors.required;

    const phone = asciiDigits(String(customerInfo.phone || "").trim());
    const digits = phone.replace(/\D/g, "");
    if (!phone) nextErrors.phone = copy.errors.required;
    else if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) nextErrors.phone = copy.errors.phone;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const receiver = settings.whatsapp;
    if (!receiver || normalizeNumber(receiver).length < 8) {
      setWaState("unavailable");
      return;
    }

    const message = buildCheckoutMessage({ lang, t, customer: customerInfo, province, lines, num, money });
    const url = waUrl(receiver, message);
    setWaLink(url);
    const orderItems = lines.filter((line) => line.p?.dbId && !line.unavailable).map((line) => ({
      product_id: line.p.dbId, quantity: Number(line.qty),
      ...(line.variantId ? { variant_id: line.variantId } : {}),
    }));
    if (isSupabaseConfigured && orderItems.length === lines.length && orderItems.length) {
      let key = "";
      try {
        key = sessionStorage.getItem("faqiri-order-idempotency") || crypto.randomUUID();
        sessionStorage.setItem("faqiri-order-idempotency", key);
      } catch { key = crypto.randomUUID(); }
      setRecordState("saving");
      fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: { idempotency_key: key, items: orderItems, customer: {
          name: customerInfo.name, phone, province: province.en, district: customerInfo.district || "",
          address: customerInfo.address, notes: customerInfo.notes || "",
        } } }),
      }).then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) throw new Error("order_save_failed");
        try { sessionStorage.removeItem("faqiri-order-idempotency"); } catch { /* The request was saved. */ }
        setRecordState(result.email_notification_sent ? "saved" : "email_failed");
      }).catch(() => setRecordState("failed"));
    }
    const popup = window.open(url, "_blank");
    if (popup) {
      popup.opener = null;
      setWaState("ready");
    } else {
      setWaState("blocked");
    }
  };

  return (
      <section dir={fa ? "rtl" : "ltr"} className="order-page" style={colors}>
      <div className="order-container">
        <header className="order-heading">
          <Link to="/shop" className="order-back-link">
            <ArrowLeft aria-hidden="true" />
            <span>{copy.backToShop}</span>
          </Link>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </header>

        {lines.length === 0 ? (
          <section className="order-card order-empty-card">
            <h2>{copy.emptyTitle}</h2>
            <p>{copy.emptyText}</p>
            <Link to="/shop" className="order-secondary-link" style={{ backgroundColor: dark ? "#1E8A67" : "#176B50", borderColor: dark ? "#1E8A67" : "#176B50", color: "#FFFFFF" }}>{copy.goShop}</Link>
          </section>
        ) : (
          <>
            <div className="order-cards">
              <section className="order-card order-customer-card" aria-labelledby="order-customer-title">
                <h2 id="order-customer-title" className="order-card-title">
                  <span className="order-title-icon"><UserRound aria-hidden="true" /></span>
                  {copy.formTitle}
                </h2>
                <form id="order-form" noValidate onSubmit={handleSubmit}>
                  <div className="order-fields-grid">
                    <Field id="order-name" label={copy.fullName} required error={errors.name}>
                      <input id="order-name" name="name" type="text" autoComplete="name" required value={customerInfo.name || ""} onChange={update("name")} placeholder={copy.namePlaceholder} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "order-name-error" : undefined} className="order-input" />
                    </Field>
                    <Field id="order-phone" label={copy.phone} required error={errors.phone}>
                      <input id="order-phone" name="phone" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" required value={customerInfo.phone || ""} onChange={update("phone")} placeholder={copy.phonePlaceholder} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "order-phone-error" : undefined} className="order-input" />
                    </Field>
                    <Field id="order-province" label={copy.province} required error={errors.province}>
                      <div className="order-province-picker" ref={provincePickerRef}>
                        <button
                          id="order-province"
                          type="button"
                          role="combobox"
                          aria-haspopup="listbox"
                          aria-expanded={provinceOpen}
                          aria-controls="order-province-listbox"
                          aria-activedescendant={provinceOpen ? `order-province-option-${provinceActiveIndex}` : undefined}
                          aria-invalid={Boolean(errors.province)}
                          aria-describedby={errors.province ? "order-province-error" : undefined}
                          className="order-input order-province-trigger"
                          onClick={() => {
                            setProvinceActiveIndex(Math.max(0, AFGHANISTAN_PROVINCES.indexOf(selectedProvince)));
                            setProvinceOpen((open) => !open);
                          }}
                          onKeyDown={handleProvinceKeyDown}
                        >
                          <span className={selectedProvince ? "" : "order-province-placeholder"}>{selectedProvince?.[lang] || copy.provincePlaceholder}</span>
                          <ChevronDown aria-hidden="true" />
                        </button>
                        {provinceOpen ? (
                          <div
                            id="order-province-listbox"
                            ref={provinceListboxRef}
                            className="order-province-options"
                            data-side={provinceMenuSide}
                            style={{ maxHeight: `${provinceMenuMaxHeight}px` }}
                            role="listbox"
                            aria-labelledby="order-province-label"
                          >
                            {AFGHANISTAN_PROVINCES.map((province, index) => (
                              <div
                                id={`order-province-option-${index}`}
                                key={province.en}
                                role="option"
                                aria-selected={selectedProvince?.en === province.en}
                                data-active={provinceActiveIndex === index ? "true" : undefined}
                                className="order-province-option"
                                onPointerDown={(event) => event.preventDefault()}
                                onMouseEnter={() => setProvinceActiveIndex(index)}
                                onClick={() => selectProvince(province)}
                              >
                                {province[lang]}
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </Field>
                    <Field id="order-district" label={copy.area} required error={errors.district}>
                      <input id="order-district" name="district" type="text" autoComplete="address-level2" required value={customerInfo.district || ""} onChange={update("district")} placeholder={copy.areaPlaceholder} aria-invalid={Boolean(errors.district)} aria-describedby={errors.district ? "order-district-error" : undefined} className="order-input" />
                    </Field>
                    <Field id="order-address" label={copy.address} required error={errors.address} fullWidth>
                      <input id="order-address" name="address" type="text" autoComplete="street-address" dir="auto" required value={customerInfo.address || ""} onChange={update("address")} placeholder={copy.addressPlaceholder} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "order-address-error" : undefined} className="order-input" />
                    </Field>
                  </div>
                </form>
              </section>

              <div className="order-products-column">
                <section className="order-card order-products-card" aria-labelledby="order-products-title">
                  <h2 id="order-products-title" className="order-card-title">
                    <span className="order-title-icon"><PackageCheck aria-hidden="true" /></span>
                    {copy.summaryTitle}
                  </h2>
                  <ul className="order-product-list">
                    {lines.map((line) => {
                      const product = line.p;
                      const variant = typeof product.variant === "object" ? product.variant?.[lang] : product.variant;
                      const minimum = minQty(product);
                      return (
                        <li key={product.id} className="order-product-row">
                          <div className="order-product-image"><ProductImage p={product} lang={lang} /></div>
                          <div className="order-product-info">
                            <h3>{product.name?.[lang] || product.name?.en}</h3>
                            {variant ? <p className="order-product-variant">{copy.variant}: {variant}</p> : null}
                            <div className="order-product-controls">
                              <div className="order-quantity" role="group" aria-label={copy.quantity}>
                                <button type="button" onClick={() => setQty(product.id, -1)} disabled={line.qty <= minimum} aria-label={copy.decrease}><Minus aria-hidden="true" /></button>
                                <span>{num(line.qty)}</span>
                                <button type="button" onClick={() => setQty(product.id, 1)} aria-label={copy.increase}><Plus aria-hidden="true" /></button>
                              </div>
                              <button type="button" onClick={() => del(product.id)} className="order-remove" aria-label={copy.remove}><Trash2 aria-hidden="true" /><span>{copy.remove}</span></button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="order-submit-area">
                    {waState === "ready" ? <p role="status" aria-live="polite" className="order-status order-status--success">{copy.whatsappReady}</p> : null}
                    {waState === "blocked" ? (
                      <div role="status" aria-live="polite" className="order-status order-status--warning">
                        <p>{copy.whatsappBlocked}</p>
                        <a href={waLink} target="_blank" rel="noopener noreferrer">{copy.openWhatsApp}</a>
                      </div>
                    ) : null}
                    {waState === "unavailable" ? <p role="alert" className="order-status order-status--error">{copy.whatsappUnavailable}</p> : null}
                    {recordState === "saving" ? <p role="status" className="order-status">{lang === "fa" ? "سفارش در حال ثبت است…" : "Saving the order…"}</p> : null}
                    {recordState === "saved" ? <p role="status" className="order-status order-status--success">{lang === "fa" ? "شمارهٔ سفارش ثبت‌شده نیز آماده است." : "Your order has also been recorded."}</p> : null}
                    {recordState === "email_failed" ? <p role="alert" className="order-status order-status--warning">{lang === "fa" ? "سفارش در پایگاه داده ثبت شد، اما اطلاع‌رسانی ایمیلی به فروشگاه انجام نشد. لطفاً ادامهٔ سفارش را در واتساپ پیگیری کنید." : "Your order was saved, but the store email notification was not delivered. Please continue through WhatsApp."}</p> : null}
                    {recordState === "failed" ? <p role="status" className="order-status">{lang === "fa" ? "ثبت آنلاین سفارش انجام نشد؛ ادامهٔ سفارش شما در واتساپ آماده است." : "Online order storage was unavailable; your WhatsApp order is still ready."}</p> : null}
                    <button type="submit" form="order-form" className="order-submit-button" style={{ backgroundColor: dark ? "#1E8A67" : "#176B50", borderColor: dark ? "#1E8A67" : "#176B50", color: "#FFFFFF" }}>
                      <MessageCircle aria-hidden="true" />
                      <span>{copy.submitButton}</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function Order() {
  return (
    <ShopRuntime>
      <OrderPage />
    </ShopRuntime>
  );
}
