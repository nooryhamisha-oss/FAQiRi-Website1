-- Preserve existing category edits. Existing IDs are never updated here.
insert into public.faqiri_categories(id,slug,name_en,name_fa,icon,sort_order,active)
values
  ('electronics','electronics','Electronics & Appliances',null,'headphones',0,true),
  ('care','care','Care, Medical & Sports',null,'heart',1,true),
  ('decor','decor','Decorative Products',null,'vase',2,true),
  ('beauty','beauty','Beauty & Hygiene',null,'bottle',3,true),
  ('home','home','Home & Miscellaneous',null,'pot',4,true)
on conflict (id) do nothing;
