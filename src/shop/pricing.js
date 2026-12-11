export const minQty = p => Math.max(1, (p && p.minQty) || 1)
// Unit price, or "N for X" bundle price when the product has a deal (e.g. 2 for 350 AFN).
export function lineTotal(p, qty) {
  const d = p.deal
  if (d && d.qty > 1 && d.price > 0) return Math.floor(qty / d.qty) * d.price + (qty % d.qty) * p.price
  return p.price * qty
}
