import { lineTotal } from './pricing.js'
export function normalizeNumber(n) {
  let d = String(n || '').replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '93' + d.slice(1)   // Afghan local format 07xx -> 937xx
  return d
}
export const waUrl = (number, text) => `https://wa.me/${normalizeNumber(number)}?text=${encodeURIComponent(text)}`
export function buildCheckoutMessage({ lang, t, customer, province, lines, num, money }) {
  const labels = lang === 'fa'
    ? { productId: '\u0634\u0646\u0627\u0633\u0647 \u0645\u062d\u0635\u0648\u0644', quantity: '\u062a\u0639\u062f\u0627\u062f', unitPrice: '\u0642\u06cc\u0645\u062a \u0648\u0627\u062d\u062f', lineTotal: '\u0642\u06cc\u0645\u062a \u06a9\u0644', orderTotal: '\u0645\u062c\u0645\u0648\u0639 \u06a9\u0644' }
    : { productId: 'Product ID', quantity: 'Quantity', unitPrice: 'Unit price', lineTotal: 'Line total', orderTotal: 'Order total' }
  const w = t.wa
  const items = lines.map(({ p, qty }, index) => {
    const name = p.name?.[lang] || p.name?.en || p.name
    const variant = typeof p.variant === 'object' ? p.variant?.[lang] : p.variant
    return `${index + 1}. ${name}${variant ? ` (${variant})` : ''}\n   ${labels.productId}: ${p.id} | ${labels.quantity}: ${num(qty)} | ${labels.unitPrice}: ${money(p.price)} | ${labels.lineTotal}: ${money(lineTotal(p, qty))}`
  })
  const total = lines.reduce((sum, { p, qty }) => sum + lineTotal(p, qty), 0)
  const address = [province?.[lang] || province?.en, customer.district?.trim(), customer.address?.trim()].filter(Boolean).join(', ')

  return [
    `*${w.title}*`, '',
    `${w.name}: ${customer.name.trim()}`,
    `${w.phone}: ${customer.phone.trim()}`,
    `${w.address}: ${address}`,
    '', `*${w.items}:*`, ...items, '',
    `*${labels.orderTotal}: ${money(total)}*`,
  ].join('\n')
}
export function buildOrderMessage({ t, lang, money, customer, zone, lines, subtotal, delivery, total }) {
  const w = t.wa
  const items = lines.map((l, i) => `${i + 1}. ${l.p.name[lang]} × ${l.qty} = ${money(lineTotal(l.p, l.qty))}`).join('\n')
  return [
    `*${w.title}*`, '',
    `${w.name}: ${customer.name}`, `${w.phone}: ${customer.phone}`,
    `${w.area}: ${zone[lang]} (${w.delivery}: ${money(zone.price)})`, `${w.address}: ${customer.address}`,
    customer.notes ? `${w.notes}: ${customer.notes}` : null, '',
    `*${w.items}:*`, items, '',
    `${w.subtotal}: ${money(subtotal)}`, `${w.delivery}: ${money(delivery)}`, `*${w.total}: ${money(total)}*`,
  ].filter(x => x !== null).join('\n')
}
