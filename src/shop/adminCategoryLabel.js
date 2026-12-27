export function adminCategoryLabel(category = {}, language = "en", fallback = "") {
  const localized = (language === "fa" ? category.name_fa : category.name_en)?.trim();
  if (localized) return localized;
  if (language === "fa" && category.id === "decor") return "\u0645\u062d\u0635\u0648\u0644\u0627\u062a \u062a\u0632\u0626\u06cc\u0646\u06cc";
  const alternate = (language === "fa" ? category.name_en : category.name_fa)?.trim();
  if (alternate) return alternate;
  return category.id ? `\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc (${category.id})` : fallback;
}
