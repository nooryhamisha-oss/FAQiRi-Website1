import { useNavigate, useParams } from "react-router-dom";

import ProductPage from "../components/shop/ProductPage.jsx";
import { ShopRuntime, useShop } from "../components/shop/ShopRuntime.jsx";

function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const shop = useShop();
  const product = shop.products.find((item) => String(item.id) === id);

  if (!product) {
    return (
      <div className="pdp">
        <div className="crumbs">{shop.fa ? "محصول پیدا نشد" : "Product not found"}</div>
        <button className="btn" onClick={() => navigate("/shop")}>{shop.t.back}</button>
      </div>
    );
  }

  return (
    <ProductPage
      key={product.id}
      p={product}
      t={shop.t}
      lang={shop.lang}
      num={shop.num}
      money={shop.money}
      onAdd={shop.onAdd}
      onOpen={shop.onOpen}
      onHome={shop.onHome}
    />
  );
}

export default function ProductDetails() {
  return (
    <ShopRuntime>
      <ProductDetailsPage />
    </ShopRuntime>
  );
}
