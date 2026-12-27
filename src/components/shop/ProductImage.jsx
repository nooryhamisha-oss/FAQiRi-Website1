import { useState } from 'react'
import Icon from './Icon.jsx'
import { CATS } from '../../shop/data.js'
import { localized } from '../../shop/localized.js'

// Shows the owner's photo; if there is none (or it fails to load) shows a quiet placeholder.
export default function ProductImage({ p, lang, idx = 0, eager = false }) {
  const image = p.images?.[idx]
  const src = typeof image === 'string' ? image : image?.url
  const [bad, setBad] = useState(null)
  if (!src || bad === src) {
    const c = CATS.find(x => x.id === p.cat)
    return <div className="ph" role="img" aria-label={localized(p.name, lang)}><Icon n={c ? c.icon : 'image'} s={44} /></div>
  }
  return <img src={src} alt={localized(p.name, lang)} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" referrerPolicy="no-referrer" onError={() => setBad(src)} />
}
