export function productDuplicateQuery(nameFa) {
  return new URLSearchParams({
    select: "id",
    name_fa: `eq.${String(nameFa || "").trim()}`,
    limit: "1",
  });
}

export function productSlugForPersianName(nameFa) {
  const normalized = String(nameFa || "").trim().replace(/\s+/g, " ");
  const codePoints = [...normalized].map((character) => character.codePointAt(0).toString(16)).join("-");
  return codePoints ? `fa-${codePoints}` : "";
}
