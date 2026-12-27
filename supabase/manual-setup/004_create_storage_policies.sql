-- Public product images, restricted writes.
-- This matches bucket.public=true, the public catalog RPC and browser public URLs.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('faqiri-product-images','faqiri-product-images',true,5242880,
  array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=excluded.public,
  file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists faqiri_private_images_admin_read on storage.objects;
drop policy if exists faqiri_private_images_admin_insert on storage.objects;
drop policy if exists faqiri_private_images_admin_update on storage.objects;
drop policy if exists faqiri_private_images_admin_delete on storage.objects;
drop policy if exists faqiri_product_images_public_read on storage.objects;
create policy faqiri_product_images_public_read on storage.objects
  for select to anon,authenticated using (bucket_id='faqiri-product-images');
drop policy if exists faqiri_product_images_admin_insert on storage.objects;
create policy faqiri_product_images_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write')
    and (storage.foldername(name))[1]='products');
drop policy if exists faqiri_product_images_admin_update on storage.objects;
create policy faqiri_product_images_admin_update on storage.objects
  for update to authenticated
  using (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write'))
  with check (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write')
    and (storage.foldername(name))[1]='products');
drop policy if exists faqiri_product_images_admin_delete on storage.objects;
create policy faqiri_product_images_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write'));
commit;
