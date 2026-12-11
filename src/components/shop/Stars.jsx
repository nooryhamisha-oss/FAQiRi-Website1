export default function Stars({ v }) {
  const r = Math.round(v)
  return <span className="stars" aria-label={`${v}/5`}>{'★'.repeat(r)}{'☆'.repeat(5 - r)}</span>
}
