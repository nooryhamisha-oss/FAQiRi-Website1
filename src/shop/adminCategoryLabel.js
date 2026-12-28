const ADMIN_CATEGORY_LABELS = {
  en: {
    electronics: "Electronics & Appliances",
    care: "Care, Medical & Sports",
    decor: "Decorative Products",
    beauty: "Beauty & Hygiene",
    home: "Home & Miscellaneous",
  },
  fa: {
    electronics: "الکترونیک و لوازم برقی",
    care: "مراقبت، طبی و ورزشی",
    decor: "وسایل تزئینی",
    beauty: "زیبایی و بهداشت",
    home: "خانه و متفرقه",
  },
};

export function adminCategoryLabel(category = {}, language = "en", fallback = "") {
  const locale = language === "fa" ? "fa" : "en";
  const englishName = category.name_en?.trim();
  const persianName = category.name_fa?.trim();
  if (locale === "en" && englishName) return englishName;
  if (locale === "fa" && persianName && /[\u0600-\u06ff]/u.test(persianName)) return persianName;
  const knownLabel = ADMIN_CATEGORY_LABELS[locale][category.id];
  if (knownLabel) return knownLabel;
  if (locale === "fa") return category.id ? `\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc (${category.id})` : fallback;
  return fallback || category.id || "";
}
