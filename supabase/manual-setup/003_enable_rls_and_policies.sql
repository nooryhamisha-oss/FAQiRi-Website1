-- FAQiRi policy re-assertion. Run after 001 and 002.
-- Base-table policies are created idempotently in 001; this file makes the
-- complete RLS posture easy to review from Supabase SQL Editor.
begin;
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

revoke all on public.faqiri_categories, public.faqiri_products,
  public.faqiri_product_images, public.faqiri_product_variants,
  public.faqiri_product_attributes, public.faqiri_roles,
  public.faqiri_permissions, public.faqiri_role_permissions,
  public.faqiri_user_roles, public.faqiri_inventory,
  public.faqiri_inventory_movements, public.faqiri_store_settings,
  public.faqiri_orders, public.faqiri_order_items, public.faqiri_audit_log
  from anon, authenticated;
grant select, insert, update, delete on public.faqiri_categories,
  public.faqiri_products, public.faqiri_product_images,
  public.faqiri_product_variants, public.faqiri_product_attributes,
  public.faqiri_roles, public.faqiri_permissions, public.faqiri_role_permissions,
  public.faqiri_user_roles, public.faqiri_inventory,
  public.faqiri_inventory_movements, public.faqiri_store_settings,
  public.faqiri_orders, public.faqiri_order_items, public.faqiri_audit_log
  to authenticated;
commit;
