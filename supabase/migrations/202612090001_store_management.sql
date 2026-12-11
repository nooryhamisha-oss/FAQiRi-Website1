create extension if not exists pgcrypto;

create table if not exists public.categories (
  id text primary key,
  name_en text not null,
  name_fa text,
  slug text not null unique,
  icon text not null default 'image',
  sort_order integer not null default 0,
  active boolean not null default true,
  translation_review_required boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  legacy_id bigint unique,
  slug text not null unique,
  category_id text not null references public.categories(id) on update cascade on delete restrict,
  name_en text not null,
  name_fa text,
  short_description_en text not null default '',
  short_description_fa text,
  description_en text not null default '',
  description_fa text,
  specifications jsonb not null default '{}'::jsonb,
  price numeric(12,2) not null check (price >= 0),
  old_price numeric(12,2) check (old_price is null or old_price >= 0),
  price_type_en text not null default '',
  price_type_fa text,
  minimum_quantity integer not null default 1 check (minimum_quantity >= 1),
  package_deals jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  in_stock boolean not null default true,
  rating numeric(3,2) not null default 0 check (rating between 0 and 5),
  reviews integer not null default 0 check (reviews >= 0),
  badge text not null default '',
  featured boolean not null default false,
  status text not null default 'active' check (status in ('active', 'archived')),
  sort_order integer not null default 0,
  translation_review_required boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_public_order_idx on public.products(status, sort_order, created_at desc);
create index if not exists products_category_idx on public.products(category_id, status);

create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  whatsapp text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  hero_image text not null default '',
  currency text not null default 'AFN',
  accepting_orders boolean not null default true,
  public_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists settings_set_updated_at on public.store_settings;
create trigger settings_set_updated_at before update on public.store_settings
for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories for select to anon, authenticated
using (active = true);
drop policy if exists categories_admin_read on public.categories;
create policy categories_admin_read on public.categories for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert on public.categories for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update on public.categories for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete on public.categories for delete to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon, authenticated
using (status = 'active');
drop policy if exists products_admin_read on public.products;
create policy products_admin_read on public.products for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert on public.products for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists products_admin_update on public.products;
create policy products_admin_update on public.products for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete on public.products for delete to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');

drop policy if exists settings_public_read on public.store_settings;
create policy settings_public_read on public.store_settings for select to anon, authenticated
using (id = 1);
drop policy if exists settings_admin_insert on public.store_settings;
create policy settings_admin_insert on public.store_settings for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists settings_admin_update on public.store_settings;
create policy settings_admin_update on public.store_settings for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');
drop policy if exists product_images_admin_insert on storage.objects;
create policy product_images_admin_insert on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists product_images_admin_update on storage.objects;
create policy product_images_admin_update on storage.objects for update to authenticated
using (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin')
with check (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');
drop policy if exists product_images_admin_delete on storage.objects;
create policy product_images_admin_delete on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'store_admin');

grant select on public.categories, public.products, public.store_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant insert, update on public.store_settings to authenticated;

comment on column public.products.legacy_id is 'Original numeric ID from src/shop/seed.json; retain it for carts saved in localStorage.';
comment on column public.products.translation_review_required is 'True when imported Dari text needs manual correction; do not auto-translate.';
