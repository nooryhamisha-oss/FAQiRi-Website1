-- FAQiRi management schema v1.
-- Additive namespaced objects; legacy products/categories/settings are untouched.
-- This migration has NOT been executed. Apply only after remote history review.

begin;

create table if not exists public.faqiri_categories (
  id text primary key,
  parent_id text references public.faqiri_categories(id) on delete restrict,
  slug text not null unique,
  name_en text not null check (length(btrim(name_en)) > 0),
  name_fa text,
  description_en text not null default '',
  description_fa text,
  icon text not null default 'image',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);

create table if not exists public.faqiri_products (
  id uuid primary key default gen_random_uuid(),
  legacy_id bigint unique,
  slug text not null unique,
  category_id text not null references public.faqiri_categories(id) on update cascade on delete restrict,
  name_en text not null check (length(btrim(name_en)) > 0),
  name_fa text,
  short_description_en text not null default '',
  short_description_fa text,
  description_en text not null default '',
  description_fa text,
  price numeric(12,2) not null check (price >= 0),
  currency char(3) not null default 'AFN' check (currency ~ '^[A-Z]{3}$'),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  price_note_en text not null default '',
  price_note_fa text,
  minimum_quantity integer not null default 1 check (minimum_quantity >= 1),
  package_deals jsonb not null default '[]'::jsonb check (jsonb_typeof(package_deals) = 'array'),
  badge text not null default '',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  sort_order integer not null default 0,
  source_stock_available boolean not null default false,
  rating numeric(3,2) not null default 0 check (rating between 0 and 5),
  reviews integer not null default 0 check (reviews >= 0),
  translation_review_required boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqiri_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.faqiri_products(id) on delete restrict,
  bucket_id text not null default 'faqiri-product-images' check (bucket_id = 'faqiri-product-images'),
  storage_path text not null unique,
  source_path text not null,
  source_sha256 char(64) not null check (source_sha256 ~ '^[a-f0-9]{64}$'),
  alt_text_en text not null default '',
  alt_text_fa text,
  sort_order integer not null check (sort_order >= 0),
  is_primary boolean not null default false,
  upload_state text not null default 'pending' check (upload_state in ('pending','ready','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, source_path),
  unique(product_id, sort_order)
);
create unique index if not exists faqiri_one_primary_image_idx
  on public.faqiri_product_images(product_id) where is_primary;

create table if not exists public.faqiri_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.faqiri_products(id) on delete restrict,
  sku text unique,
  variant_key text not null,
  label_en text not null,
  label_fa text,
  option_values jsonb not null default '{}'::jsonb check (jsonb_typeof(option_values) = 'object'),
  price_delta numeric(12,2) not null default 0,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, variant_key),
  check (length(btrim(variant_key)) > 0)
);

create table if not exists public.faqiri_product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.faqiri_products(id) on delete restrict,
  attribute_key text not null,
  label_en text not null,
  label_fa text,
  value_en text not null,
  value_fa text,
  unit text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, attribute_key),
  check (length(btrim(attribute_key)) > 0)
);

create table if not exists public.faqiri_roles (
  role_key text primary key,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.faqiri_permissions (
  permission_key text primary key,
  description text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.faqiri_role_permissions (
  role_key text not null references public.faqiri_roles(role_key) on delete cascade,
  permission_key text not null references public.faqiri_permissions(permission_key) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(role_key, permission_key)
);
create table if not exists public.faqiri_user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_key text not null references public.faqiri_roles(role_key) on delete restrict,
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key(user_id, role_key, granted_at),
  check (revoked_at is null or revoked_at >= granted_at)
);
create unique index if not exists faqiri_one_active_role_idx
  on public.faqiri_user_roles(user_id, role_key) where revoked_at is null;

create table if not exists public.faqiri_inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.faqiri_products(id) on delete restrict,
  variant_id uuid references public.faqiri_product_variants(id) on delete restrict,
  quantity_on_hand integer check (quantity_on_hand is null or quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  source_availability text not null default 'unknown' check (source_availability in ('available','unavailable','unknown')),
  allow_backorder boolean not null default false,
  updated_at timestamptz not null default now(),
  check ((product_id is not null)::integer + (variant_id is not null)::integer = 1)
);
create unique index if not exists faqiri_inventory_product_idx
  on public.faqiri_inventory(product_id) where product_id is not null;
create unique index if not exists faqiri_inventory_variant_idx
  on public.faqiri_inventory(variant_id) where variant_id is not null;

create table if not exists public.faqiri_inventory_movements (
  id uuid primary key default gen_random_uuid(),
  inventory_id uuid not null references public.faqiri_inventory(id) on delete restrict,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text not null,
  reference text,
  idempotency_key text not null unique,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.faqiri_store_settings (
  id smallint primary key default 1 check (id = 1),
  whatsapp text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  hero_image text not null default '',
  currency char(3) not null default 'AFN' check (currency ~ '^[A-Z]{3}$'),
  accepting_orders boolean not null default false,
  public_settings jsonb not null default '{}'::jsonb check (jsonb_typeof(public_settings) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqiri_orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  idempotency_key text not null unique,
  request_hash char(32) not null,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','fulfilled','cancelled','rejected')),
  customer_name text not null,
  customer_phone text not null,
  customer_province text not null,
  customer_district text not null default '',
  customer_address text not null,
  customer_notes text not null default '',
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_amount numeric(12,2) not null default 0 check (delivery_amount >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (length(btrim(customer_name)) between 1 and 120),
  check (length(btrim(customer_phone)) between 7 and 32),
  check (length(btrim(customer_address)) between 1 and 500),
  check (total_amount = subtotal + delivery_amount - discount_amount)
);
create table if not exists public.faqiri_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.faqiri_orders(id) on delete restrict,
  product_id uuid references public.faqiri_products(id) on delete set null,
  variant_id uuid references public.faqiri_product_variants(id) on delete set null,
  product_name_en_snapshot text not null,
  product_name_fa_snapshot text,
  sku_snapshot text,
  variant_label_snapshot text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity >= 1),
  line_total numeric(12,2) not null check (line_total >= 0),
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.faqiri_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  change_data jsonb not null default '{}'::jsonb check (jsonb_typeof(change_data) = 'object'),
  request_id text,
  created_at timestamptz not null default now()
);

create index if not exists faqiri_categories_parent_order_idx on public.faqiri_categories(parent_id, active, sort_order);
create index if not exists faqiri_products_category_status_order_idx on public.faqiri_products(category_id, status, sort_order);
create index if not exists faqiri_products_public_order_idx on public.faqiri_products(status, sort_order, published_at desc);
create index if not exists faqiri_images_product_order_idx on public.faqiri_product_images(product_id, sort_order);
create index if not exists faqiri_variants_product_active_order_idx on public.faqiri_product_variants(product_id, active, sort_order);
create index if not exists faqiri_attributes_product_order_idx on public.faqiri_product_attributes(product_id, sort_order);
create index if not exists faqiri_user_roles_active_idx on public.faqiri_user_roles(user_id, role_key) where revoked_at is null;
create index if not exists faqiri_inventory_movements_time_idx on public.faqiri_inventory_movements(inventory_id, created_at desc);
create index if not exists faqiri_orders_created_status_idx on public.faqiri_orders(created_at desc, status);
create index if not exists faqiri_order_items_order_idx on public.faqiri_order_items(order_id);
create index if not exists faqiri_audit_log_entity_time_idx on public.faqiri_audit_log(entity, entity_id, created_at desc);

create or replace function public.faqiri_set_updated_at()
returns trigger language plpgsql set search_path = pg_catalog, public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'faqiri_categories','faqiri_products','faqiri_product_images','faqiri_product_variants',
    'faqiri_product_attributes','faqiri_roles','faqiri_store_settings','faqiri_orders'
  ] loop
    if not exists (
      select 1 from pg_trigger t
      join pg_class c on c.oid = t.tgrelid
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = table_name
        and t.tgname = table_name || '_set_updated_at' and not t.tgisinternal
    ) then
      execute format('create trigger %I before update on public.%I for each row execute function public.faqiri_set_updated_at()', table_name || '_set_updated_at', table_name);
    end if;
  end loop;
end;
$$;

insert into public.faqiri_roles(role_key, description) values
  ('store_owner','Full store control and role administration.'),
  ('store_admin','Catalog and store administration.'),
  ('catalog_editor','Catalog and category editing.'),
  ('order_manager','Order review and status management.'),
  ('inventory_manager','Inventory adjustments.'),
  ('read_only','Read-only management access.')
on conflict (role_key) do nothing;

insert into public.faqiri_permissions(permission_key, description) values
  ('dashboard.read','Read management dashboard.'),
  ('products.read','Read all catalog records.'),
  ('products.manage','Create and edit catalog records.'),
  ('products.publish','Publish or unpublish products.'),
  ('products.delete','Delete eligible products.'),
  ('categories.manage','Manage category tree.'),
  ('products.images.write','Manage product media.'),
  ('products.attributes.write','Manage product attributes and variants.'),
  ('inventory.read','Read inventory.'),
  ('inventory.manage','Adjust inventory.'),
  ('orders.read','Read customer orders.'),
  ('orders.manage','Change order status.'),
  ('settings.manage','Manage storefront settings.'),
  ('roles.manage','Grant and revoke roles.'),
  ('audit.read','Read administrative audit history.')
on conflict (permission_key) do nothing;

insert into public.faqiri_role_permissions(role_key, permission_key)
select 'store_owner', permission_key from public.faqiri_permissions
on conflict do nothing;
insert into public.faqiri_role_permissions(role_key, permission_key) values
  ('store_admin','dashboard.read'),('store_admin','products.read'),('store_admin','products.manage'),
  ('store_admin','products.publish'),('store_admin','products.delete'),('store_admin','categories.manage'),
  ('store_admin','products.images.write'),('store_admin','products.attributes.write'),
  ('store_admin','inventory.read'),('store_admin','inventory.manage'),('store_admin','orders.read'),
  ('store_admin','orders.manage'),('store_admin','settings.manage'),('store_admin','audit.read'),
  ('catalog_editor','dashboard.read'),('catalog_editor','products.read'),('catalog_editor','products.manage'),
  ('catalog_editor','categories.manage'),('catalog_editor','products.images.write'),('catalog_editor','products.attributes.write'),
  ('order_manager','dashboard.read'),('order_manager','orders.read'),('order_manager','orders.manage'),
  ('inventory_manager','dashboard.read'),('inventory_manager','inventory.read'),('inventory_manager','inventory.manage'),
  ('read_only','dashboard.read'),('read_only','products.read'),('read_only','inventory.read'),('read_only','orders.read')
on conflict do nothing;

create or replace function public.faqiri_has_permission(required_permission text)
returns boolean language sql stable security definer
set search_path = pg_catalog, public, auth as $$
  select exists (
    select 1 from public.faqiri_user_roles ur
    join public.faqiri_roles r on r.role_key = ur.role_key and r.active
    join public.faqiri_role_permissions rp on rp.role_key = ur.role_key
    where ur.user_id = auth.uid() and ur.revoked_at is null
      and rp.permission_key = required_permission
  );
$$;
revoke all on function public.faqiri_has_permission(text) from public;
grant execute on function public.faqiri_has_permission(text) to authenticated;

alter table public.faqiri_categories enable row level security;
alter table public.faqiri_products enable row level security;
alter table public.faqiri_product_images enable row level security;
alter table public.faqiri_product_variants enable row level security;
alter table public.faqiri_product_attributes enable row level security;
alter table public.faqiri_roles enable row level security;
alter table public.faqiri_permissions enable row level security;
alter table public.faqiri_role_permissions enable row level security;
alter table public.faqiri_user_roles enable row level security;
alter table public.faqiri_inventory enable row level security;
alter table public.faqiri_inventory_movements enable row level security;
alter table public.faqiri_store_settings enable row level security;
alter table public.faqiri_orders enable row level security;
alter table public.faqiri_order_items enable row level security;
alter table public.faqiri_audit_log enable row level security;

revoke all on public.faqiri_categories, public.faqiri_products, public.faqiri_product_images,
  public.faqiri_product_variants, public.faqiri_product_attributes, public.faqiri_roles,
  public.faqiri_permissions, public.faqiri_role_permissions, public.faqiri_user_roles,
  public.faqiri_inventory, public.faqiri_inventory_movements, public.faqiri_store_settings,
  public.faqiri_orders, public.faqiri_order_items, public.faqiri_audit_log from anon, authenticated;
grant select, insert, update, delete on public.faqiri_categories, public.faqiri_products,
  public.faqiri_product_images, public.faqiri_product_variants, public.faqiri_product_attributes,
  public.faqiri_roles, public.faqiri_permissions, public.faqiri_role_permissions, public.faqiri_user_roles,
  public.faqiri_inventory, public.faqiri_inventory_movements, public.faqiri_store_settings,
  public.faqiri_orders, public.faqiri_order_items, public.faqiri_audit_log to authenticated;

-- No anonymous access to sensitive base tables. Public reads use a narrow RPC.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_categories' and policyname='faqiri_categories_admin_select') then
    create policy faqiri_categories_admin_select on public.faqiri_categories for select to authenticated using (public.faqiri_has_permission('categories.manage') or public.faqiri_has_permission('products.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_categories' and policyname='faqiri_categories_admin_write') then
    create policy faqiri_categories_admin_write on public.faqiri_categories for all to authenticated using (public.faqiri_has_permission('categories.manage')) with check (public.faqiri_has_permission('categories.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_products' and policyname='faqiri_products_admin_select') then
    create policy faqiri_products_admin_select on public.faqiri_products for select to authenticated using (public.faqiri_has_permission('products.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_products' and policyname='faqiri_products_admin_insert') then
    create policy faqiri_products_admin_insert on public.faqiri_products for insert to authenticated with check (public.faqiri_has_permission('products.manage') and (status <> 'published' or public.faqiri_has_permission('products.publish')));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_products' and policyname='faqiri_products_admin_update') then
    create policy faqiri_products_admin_update on public.faqiri_products for update to authenticated using (public.faqiri_has_permission('products.manage')) with check (public.faqiri_has_permission('products.manage') and (status <> 'published' or public.faqiri_has_permission('products.publish')));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_products' and policyname='faqiri_products_admin_delete') then
    create policy faqiri_products_admin_delete on public.faqiri_products for delete to authenticated using (public.faqiri_has_permission('products.delete'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_product_images' and policyname='faqiri_images_admin_select') then
    create policy faqiri_images_admin_select on public.faqiri_product_images for select to authenticated using (public.faqiri_has_permission('products.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_product_images' and policyname='faqiri_images_admin_write') then
    create policy faqiri_images_admin_write on public.faqiri_product_images for all to authenticated using (public.faqiri_has_permission('products.images.write')) with check (public.faqiri_has_permission('products.images.write'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_product_variants' and policyname='faqiri_variants_admin_all') then
    create policy faqiri_variants_admin_all on public.faqiri_product_variants for all to authenticated using (public.faqiri_has_permission('products.manage')) with check (public.faqiri_has_permission('products.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_product_attributes' and policyname='faqiri_attributes_admin_all') then
    create policy faqiri_attributes_admin_all on public.faqiri_product_attributes for all to authenticated using (public.faqiri_has_permission('products.attributes.write')) with check (public.faqiri_has_permission('products.attributes.write'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_roles' and policyname='faqiri_roles_owner_select') then
    create policy faqiri_roles_owner_select on public.faqiri_roles for select to authenticated using (public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_roles' and policyname='faqiri_roles_owner_update') then
    create policy faqiri_roles_owner_update on public.faqiri_roles for update to authenticated using (public.faqiri_has_permission('roles.manage')) with check (public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_permissions' and policyname='faqiri_permissions_owner_select') then
    create policy faqiri_permissions_owner_select on public.faqiri_permissions for select to authenticated using (public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_role_permissions' and policyname='faqiri_role_permissions_owner_all') then
    create policy faqiri_role_permissions_owner_all on public.faqiri_role_permissions for all to authenticated using (public.faqiri_has_permission('roles.manage')) with check (public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_user_roles' and policyname='faqiri_user_roles_read') then
    create policy faqiri_user_roles_read on public.faqiri_user_roles for select to authenticated using (user_id=auth.uid() or public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_user_roles' and policyname='faqiri_user_roles_owner_write') then
    create policy faqiri_user_roles_owner_write on public.faqiri_user_roles for all to authenticated using (public.faqiri_has_permission('roles.manage')) with check (public.faqiri_has_permission('roles.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_inventory' and policyname='faqiri_inventory_read') then
    create policy faqiri_inventory_read on public.faqiri_inventory for select to authenticated using (public.faqiri_has_permission('inventory.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_inventory' and policyname='faqiri_inventory_write') then
    create policy faqiri_inventory_write on public.faqiri_inventory for all to authenticated using (public.faqiri_has_permission('inventory.manage')) with check (public.faqiri_has_permission('inventory.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_inventory_movements' and policyname='faqiri_inventory_movements_read') then
    create policy faqiri_inventory_movements_read on public.faqiri_inventory_movements for select to authenticated using (public.faqiri_has_permission('inventory.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_store_settings' and policyname='faqiri_settings_read') then
    create policy faqiri_settings_read on public.faqiri_store_settings for select to authenticated using (public.faqiri_has_permission('settings.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_store_settings' and policyname='faqiri_settings_write') then
    create policy faqiri_settings_write on public.faqiri_store_settings for all to authenticated using (public.faqiri_has_permission('settings.manage')) with check (public.faqiri_has_permission('settings.manage'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_orders' and policyname='faqiri_orders_read') then
    create policy faqiri_orders_read on public.faqiri_orders for select to authenticated using (public.faqiri_has_permission('orders.read'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_orders' and policyname='faqiri_orders_no_direct_update') then
    create policy faqiri_orders_no_direct_update on public.faqiri_orders for update to authenticated using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_order_items' and policyname='faqiri_order_items_read') then
    create policy faqiri_order_items_read on public.faqiri_order_items for select to authenticated using (exists (select 1 from public.faqiri_orders o where o.id=order_id and public.faqiri_has_permission('orders.read')));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='faqiri_audit_log' and policyname='faqiri_audit_read') then
    create policy faqiri_audit_read on public.faqiri_audit_log for select to authenticated using (public.faqiri_has_permission('audit.read'));
  end if;
end $$;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('faqiri-product-images','faqiri-product-images',false,10485760,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
do $$ begin
  if not exists (select 1 from storage.buckets where id='faqiri-product-images' and public=false) then
    raise exception 'faqiri-product-images exists with unsafe public configuration; inspect manually';
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='faqiri_private_images_admin_read') then
    create policy faqiri_private_images_admin_read on storage.objects for select to authenticated using (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write'));
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='faqiri_private_images_admin_insert') then
    create policy faqiri_private_images_admin_insert on storage.objects for insert to authenticated with check (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write') and (storage.foldername(name))[1]='products' and exists (select 1 from public.faqiri_products p where p.id::text=(storage.foldername(name))[2]));
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='faqiri_private_images_admin_update') then
    create policy faqiri_private_images_admin_update on storage.objects for update to authenticated using (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write')) with check (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write') and (storage.foldername(name))[1]='products' and exists (select 1 from public.faqiri_products p where p.id::text=(storage.foldername(name))[2]));
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='faqiri_private_images_admin_delete') then
    create policy faqiri_private_images_admin_delete on storage.objects for delete to authenticated using (bucket_id='faqiri-product-images' and public.faqiri_has_permission('products.images.write'));
  end if;
end $$;

commit;
