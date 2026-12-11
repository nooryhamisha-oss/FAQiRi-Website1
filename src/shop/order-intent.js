import { minQty } from "./pricing.js";

function sameId(left, right) {
  return String(left) === String(right);
}

export function productDetailsPath(productId) {
  return `/product/${encodeURIComponent(productId)}`;
}

export function createOrderIntent(cart, product) {
  if (!product?.inStock || product.id == null) return null;

  const minimum = minQty(product);
  const productIds = [product.id, product.legacyId].filter((id) => id != null);
  const existing = cart.find((item) =>
    productIds.some((id) => sameId(item.id, id)) && !item.variant,
  );
  const nextCart = existing
    ? cart.map((item) => item === existing ? { ...item, qty: Math.max(Number(item.qty) || 0, minimum) } : item)
    : [...cart, { id: product.id, qty: minimum }];

  return {
    cart: nextCart,
    path: `/order/${encodeURIComponent(product.id)}`,
    state: { productId: product.id },
  };
}
