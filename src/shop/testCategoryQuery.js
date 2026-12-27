export function testCategoryQuery() {
  return new URLSearchParams({
    select: "id,name_fa,name_en,slug,active",
    or: "(name_fa.eq.صنایع دستی آزمایشی,name_en.eq.Test Handicrafts)",
  });
}
