import { SHOP_UI } from "../../shop/ui-i18n.js";
import { localized } from "../../shop/localized.js";
import ProductImage from "./ProductImage.jsx";

export default function ProductCard({ p, t, lang, money, onOpen, onOrder }) {
  const copy = { ...t, ...SHOP_UI[lang === "fa" ? "fa" : "en"] };
  const title = localized(p.name, lang);
  const description = localized(p.shortDescription || p.desc, lang).split("\n")[0];

  return (
    <article className="shop-product-card">
      <button type="button" className="shop-product-image" data-product-id={p.id} onClick={() => onOpen(p.id)} aria-label={`${copy.details}: ${title}`}>
        <ProductImage p={p} lang={lang} />
      </button>
      <div className="shop-product-body">
        <p className="shop-product-category">{copy.categoryNames[p.cat] || p.cat}</p>
        <h2><button type="button" onClick={() => onOpen(p.id)}>{title}</button></h2>
        <p className="shop-product-description">{description}</p>
        <div className="shop-product-price-row">
          <div className="shop-product-prices">
            <strong>{money(p.price)}</strong>
          </div>
        </div>
        <p className={`shop-product-stock ${p.inStock ? "" : "is-out"}`}>
          <span aria-hidden="true" />{p.inStock ? copy.inStock : copy.out}
        </p>
        <div className="shop-product-actions">
          <button type="button" className="shop-details-button" onClick={() => onOpen(p.id)}>{copy.details}</button>
          <button type="button" className="shop-order-button" disabled={!p.inStock} onClick={() => onOrder(p)}>
            {p.inStock ? copy.orderNow : copy.out}
          </button>
        </div>
      </div>
    </article>
  );
}
