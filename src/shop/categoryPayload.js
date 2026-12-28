export function createCategoryPayload(category, createId = () => crypto.randomUUID()) {
  const nameFa = String(category.name_fa || "").trim();
  const nameEn = String(category.name_en || "").trim();
  if (!nameFa) throw new Error("category_name_fa_required");
  if (!nameEn) throw new Error("category_name_en_required");

  const slugBase = nameEn.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "category";
  const generatedSlug = category.originalId ? category.slug : slugBase + "-" + createId().slice(0, 8);
  const id = category.originalId || category.id || generatedSlug;
  return {
    id,
    row: {
      id,
      slug: category.slug || generatedSlug,
      parent_id: category.parent_id || null,
      name_en: nameEn,
      name_fa: nameFa,
      description_en: category.description_en || "",
      description_fa: category.description_fa || null,
      icon: category.icon || "image",
      sort_order: Number(category.sort_order || 0),
      active: Boolean(category.active),
    },
  };
}
