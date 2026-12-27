-- Role and permission catalog is also seeded by 001. This is safe to rerun.
begin;
insert into public.faqiri_roles(role_key, description) values
  ('store_owner','Full store control and role administration.'),
  ('store_admin','Catalog and store administration.'),
  ('catalog_editor','Catalog and category editing.'),
  ('order_manager','Order review and status management.'),
  ('inventory_manager','Inventory adjustments.'),
  ('read_only','Read-only management access.')
on conflict (role_key) do nothing;
insert into public.faqiri_permissions(permission_key, description) values
  ('dashboard.read','Read management dashboard.'),('products.read','Read all catalog records.'),
  ('products.manage','Create and edit catalog records.'),('products.publish','Publish or unpublish products.'),
  ('products.delete','Delete eligible products.'),('categories.manage','Manage category tree.'),
  ('products.images.write','Manage product media.'),('products.attributes.write','Manage attributes and variants.'),
  ('inventory.read','Read inventory.'),('inventory.manage','Adjust inventory.'),
  ('orders.read','Read customer orders.'),('orders.manage','Change order status.'),
  ('settings.manage','Manage store settings.'),('roles.manage','Grant and revoke roles.'),
  ('audit.read','Read administrative audit history.')
on conflict (permission_key) do nothing;
insert into public.faqiri_role_permissions(role_key,permission_key)
select 'store_owner',permission_key from public.faqiri_permissions on conflict do nothing;
commit;

-- First administrator assignment is intentionally a separate owner action.
-- Replace the UUID with the Auth user's ID after creating that user. Run only
-- while signed into the trusted SQL Editor as the project owner:
-- insert into public.faqiri_user_roles(user_id, role_key, granted_by)
-- values ('AUTH_USER_UUID_HERE','store_owner',auth.uid())
-- on conflict do nothing;
