import { useState } from "react";
import { SHOP_UI } from "../../shop/ui-i18n.js";
import { localized } from "../../shop/localized.js";
import { lineTotal, minQty } from "../../shop/pricing.js";
import Icon from "./Icon.jsx";
import ProductImage from "./ProductImage.jsx";

const Description = ({ text }) => {
  const lines = (text || "").split("\n").map((line) => line.trim()).filter(Boolean);
  const bullets = lines.filter((line) => line.startsWith("-")).map((line) => line.replace(/^[-•]\s*/, ""));
  const paragraphs = lines.filter((line) => !line.startsWith("-"));
  return <>{paragraphs.map((line, index) => <p key={`p-${index}`}>{line}</p>)}{bullets.length > 0 && <ul>{bullets.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul>}</>;
};

export default function ProductPage({ p, t, lang, num, money, onAdd, onOpen, onHome }) {
  const copy = { ...t, ...SHOP_UI[lang === "fa" ? "fa" : "en"] };
  const [qty, setQty] = useState(minQty(p));
  const [img, setImg] = useState(0);
  const [variant, setVariant] = useState("");
  const images = p.images?.length ? p.images : [null];
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const description = localized(p.desc, lang);
  const title = localized(p.name, lang);
  const oldPrice = Number(p.old) > Number(p.price) ? Number(p.old) : null;
  const total = lineTotal(p, qty);

  const variantName = (item) => typeof item.name === "object" ? localized(item.name, lang) : String(item.name || item.label || item.value || "");

  return (
    <main className="pdp shop-product-page">
      <button type="button" className="shop-back-to-store" onClick={onHome}><Icon n={lang === "fa" ? "right" : "left"} s={16} />{copy.backToShop}</button>
      <nav className="crumbs" aria-label={copy.productCategory}>
        <button type="button" onClick={onHome}>{t.home}</button><span aria-hidden="true">/</span>
        <button type="button" onClick={onHome}>{t.shop}</button><span aria-hidden="true">/</span>
        <span>{copy.categoryNames[p.cat] || p.cat}</span>
      </nav>

      <div className="shop-detail-layout">
        <section className="shop-gallery" aria-label={title}>
          <div className="shop-gallery-main"><ProductImage p={p} lang={lang} idx={img} eager /></div>
          {images.length > 1 && <div className="shop-gallery-thumbs" aria-label={copy.images}>
            {images.map((_, index) => <button key={`${p.id}-${index}`} type="button" className={index === img ? "selected" : ""} onClick={() => setImg(index)} aria-label={`${copy.images} ${num(index + 1)}`} aria-pressed={index === img}><ProductImage p={p} lang={lang} idx={index} /></button>)}
          </div>}
        </section>

        <section className="shop-purchase-panel">
          <p className="shop-detail-category">{copy.categoryNames[p.cat] || p.cat}</p>
          <h1>{title}</h1>
          <p className={`shop-detail-stock ${p.inStock ? "" : "is-out"}`}><span aria-hidden="true" />{p.inStock ? copy.inStock : copy.out}</p>
          <div className="shop-detail-price">
            <strong>{money(p.price)}</strong>
            {oldPrice && <><del>{money(oldPrice)}</del><span>{num(Math.round((1 - p.price / oldPrice) * 100))}%</span></>}
          </div>
          {p.note?.[lang] && <p className="shop-price-explanation"><b>{copy.priceType}:</b> {localized(p.note, lang)}</p>}
          {p.deal?.qty > 1 && <p className="shop-detail-deal">{copy.bundle(p.deal.qty, num(p.deal.price), t.afn)}</p>}
          {minQty(p) > 1 && <p className="shop-minimum-order">{copy.minimum(num(minQty(p)))}</p>}

          {variants.length > 0 && <label className="shop-variant-select">{copy.variants}
            <select value={variant} onChange={(event) => setVariant(event.target.value)}>
              <option value="">{copy.chooseVariant}</option>
              {variants.map((item, index) => <option key={item.id || index} value={item.id || item.value || variantName(item)}>{variantName(item)}</option>)}
            </select>
          </label>}

          <div className="shop-purchase-total"><span>{copy.quantity}</span><div className="shop-quantity-control" role="group" aria-label={copy.quantity}>
            <button type="button" onClick={() => setQty((current) => Math.max(minQty(p), current - 1))} disabled={qty <= minQty(p)} aria-label={copy.decrease}>−</button>
            <output>{num(qty)}</output>
            <button type="button" onClick={() => setQty((current) => current + 1)} aria-label={copy.increase}>+</button>
          </div></div>
          <div className="shop-purchase-total"><span>{t.total}</span><strong>{money(total)}</strong></div>
          <button type="button" className="shop-detail-add" disabled={!p.inStock || (variants.length > 0 && !variant)} onClick={() => onAdd(p, qty, variant || null)}>
            <Icon n="cart" s={18} />{copy.add}
          </button>
          <p className="shop-detail-currency">{copy.priceInAFN}</p>
        </section>
      </div>

      <section className="shop-detail-description">
        <h2>{copy.description}</h2>
        <Description text={description} />
      </section>

      {p.specifications && Object.keys(p.specifications).length > 0 && <section className="shop-detail-specifications">
        <h2>{copy.specifications}</h2>
        <dl>{Object.entries(p.specifications).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{localized(value, lang) || String(value)}</dd></div>)}</dl>
      </section>}

    </main>
  );
}
