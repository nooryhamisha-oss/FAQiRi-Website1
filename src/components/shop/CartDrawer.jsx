import { useState } from 'react'
import Icon from './Icon.jsx'
import ProductImage from './ProductImage.jsx'
import { lineTotal } from '../../shop/pricing.js'
import { ZONES } from '../../shop/zones.js'
import { buildOrderMessage, waUrl } from '../../shop/whatsapp.js'

export default function CartDrawer({ open, onClose, t, lang, num, money, lines, setQty, del, customer, setCustomer, whatsapp }) {
  const [tried, setTried] = useState(false)
  const zone = ZONES.find(z => z.id === customer.zone)
  const subtotal = lines.reduce((s, l) => s + lineTotal(l.p, l.qty), 0)
  const delivery = zone ? zone.price : 0
  const total = subtotal + delivery
  const set = k => e => setCustomer({ ...customer, [k]: e.target.value })
  const miss = k => tried && !String(customer[k] || '').trim()
  const ok = lines.length && zone && ['name', 'phone', 'address'].every(k => customer[k].trim())

  const send = () => {
    setTried(true)
    if (!ok || !whatsapp) return
    const text = buildOrderMessage({ t, lang, money, customer, zone, lines, subtotal, delivery, total })
    const url = waUrl(whatsapp, text)
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) { location.href = url; return }  // opens the WhatsApp app
    const w = window.open(url, '_blank')
    if (!w) location.href = url                                                                  // popup blocked -> same tab
  }
  const opt = z => <option key={z.id} value={z.id}>{z[lang]} — {money(z.price)}</option>

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-hidden={!open} aria-label={t.cart}>
        <div className="dhead"><h2>{t.cart} ({num(lines.reduce((s, l) => s + l.qty, 0))})</h2>
          <button className="icon" onClick={onClose} aria-label="close"><Icon n="x" /></button></div>
        {lines.length === 0 ? (
          <div className="empty"><Icon n="cart" s={48} /><p>{t.empty}</p><button className="btn" onClick={onClose}>{t.continue}</button></div>
        ) : (
          <>
            <div className="dbody">
              <div className="items">
                {lines.map(({ p, qty }) => (
                  <div className="item" key={p.id}>
                    <div className="mini"><ProductImage p={p} lang={lang} /></div>
                    <div className="info"><b>{p.name[lang]}</b><small>{money(p.price)}</small>
                      <div className="qty"><button onClick={() => setQty(p.id, -1)} aria-label="-"><Icon n="minus" s={14} /></button><span>{num(qty)}</span><button onClick={() => setQty(p.id, 1)} aria-label="+"><Icon n="plus" s={14} /></button></div>
                    </div>
                    <div className="end"><b>{money(lineTotal(p, qty))}</b><button className="link" onClick={() => del(p.id)}><Icon n="trash" s={13} /> {t.remove}</button></div>
                  </div>
                ))}
              </div>

              <div className="form">
                <h3><Icon n="pin" s={16} /> {t.zone}</h3>
                <select className={miss('zone') || (tried && !zone) ? 'err' : ''} value={customer.zone} onChange={set('zone')} aria-label={t.zone}>
                  <option value="">{t.zonePick}</option>
                  <optgroup label={t.axisG}>{ZONES.filter(z => z.group === 'axis').map(opt)}</optgroup>
                  <optgroup label={t.areaG}>{ZONES.filter(z => z.group === 'area').map(opt)}</optgroup>
                </select>
                <small className="hint">{zone ? `${t.delivery}: ${money(zone.price)}` : t.zoneHint}</small>
                <input className={miss('name') ? 'err' : ''} placeholder={t.fName} value={customer.name} onChange={set('name')} autoComplete="name" />
                <input className={miss('phone') ? 'err' : ''} placeholder={t.fPhone} value={customer.phone} onChange={set('phone')} inputMode="tel" dir="ltr" autoComplete="tel" />
                <input className={miss('address') ? 'err' : ''} placeholder={t.fAddr} value={customer.address} onChange={set('address')} autoComplete="street-address" />
                <input placeholder={t.fNotes} value={customer.notes} onChange={set('notes')} />
              </div>
            </div>

            <div className="dfoot">
              <div className="sum"><span>{t.subtotal}</span><span>{money(subtotal)}</span></div>
              <div className="sum"><span>{t.delivery}{zone && ` · ${zone[lang]}`}</span><span>{zone ? money(delivery) : '—'}</span></div>
              <div className="sum total"><span>{t.total}</span><span>{money(total)}</span></div>
              {tried && !whatsapp && <small className="errtext">{t.noWa}</small>}
              {tried && !ok && <small className="errtext">{t.fill}</small>}
              <button className="btn wa wide" onClick={send}><Icon n="wa" /> {t.orderWa}</button>
              <small className="hint center">{t.waNote}</small>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
