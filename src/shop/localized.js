const ENCODING_MOJIBAKE = /(?:Ã.|Â.|Ø.|Ù.|Û.|Ð.|â€|â—|�)/;

export function hasMojibake(value) {
  return typeof value === "string" && ENCODING_MOJIBAKE.test(value);
}

export function localized(value, lang) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  const preferred = value[lang];
  if (lang !== "fa" || (preferred && !hasMojibake(preferred))) return preferred || value.en || "";
  return value.en || preferred || "";
}

export function needsTranslationReview(product) {
  return [product?.name?.fa, product?.desc?.fa, product?.note?.fa].some(hasMojibake);
}
