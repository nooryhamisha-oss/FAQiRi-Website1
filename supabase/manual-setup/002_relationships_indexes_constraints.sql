-- FAQiRi public catalog and transactional operation RPCs.
-- Depends on supabase/manual-setup/001_create_tables.sql. Not executed.

begin;

-- Admin-visible payment and fulfillment tracking, kept separate from order status.
alter table public.faqiri_orders
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','paid','refunded','failed')),
  add column if not exists fulfillment_status text not null default 'unfulfilled'
    check (fulfillment_status in ('unfulfilled','processing','shipped','delivered','returned','cancelled'));
create index if not exists faqiri_orders_payment_status_idx on public.faqiri_orders(payment_status,created_at desc);
create index if not exists faqiri_orders_fulfillment_status_idx on public.faqiri_orders(fulfillment_status,created_at desc);

create or replace function public.faqiri_prevent_category_cycle()
returns trigger language plpgsql set search_path = pg_catalog, public as $$
declare
  creates_cycle boolean;
begin
  if new.parent_id is null then return new; end if;
  if new.parent_id = new.id then raise exception 'category_parent_cycle'; end if;
  with recursive descendants(id) as (
    select new.id
    union all
    select c.id from public.faqiri_categories c join descendants d on c.parent_id=d.id
  )
  select exists(select 1 from descendants where id=new.parent_id) into creates_cycle;
  if creates_cycle then raise exception 'category_parent_cycle'; end if;
  return new;
end;
$$;

do $$ begin
  if not exists (select 1 from pg_trigger where tgname='faqiri_categories_prevent_cycle') then
    create trigger faqiri_categories_prevent_cycle before insert or update of parent_id
      on public.faqiri_categories for each row execute function public.faqiri_prevent_category_cycle();
  end if;
end $$;

create or replace function public.faqiri_public_catalog()
returns jsonb language sql stable security definer
set search_path = pg_catalog, public as $$
  with recursive visible_tree(id, parent_id, slug, name_en, name_fa, icon, sort_order) as (
    select c.id, c.parent_id, c.slug, c.name_en, c.name_fa, c.icon, c.sort_order
    from public.faqiri_categories c
    where c.active and c.parent_id is null
    union all
    select c.id, c.parent_id, c.slug, c.name_en, c.name_fa, c.icon, c.sort_order
    from public.faqiri_categories c
    join visible_tree parent on parent.id=c.parent_id
    where c.active
  ),
  category_subtree(root_id, node_id) as (
    select id, id from visible_tree
    union all
    select s.root_id, child.id
    from category_subtree s
    join visible_tree child on child.parent_id=s.node_id
  ),
  -- Every node is considered as a possible branch root. This returns a child
  -- category with its own published products and each active ancestor, while
  -- excluding empty branches and inactive nodes.
  eligible_categories as (
    select distinct s.root_id as id
    from category_subtree s
    join public.faqiri_products p on p.category_id=s.node_id and p.status='published'
  ),
  public_products as (
    select p.*,
      coalesce(
        (select (i.source_availability='available' and
          (i.quantity_on_hand is null or i.quantity_on_hand-i.quantity_reserved > 0 or i.allow_backorder))
          from public.faqiri_inventory i where i.product_id=p.id limit 1),
        p.source_stock_available
      ) as sellable
    from public.faqiri_products p
    join visible_tree c on c.id=p.category_id
    where p.status='published'
  )
  select jsonb_build_object(
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'legacy_id', p.legacy_id, 'slug', p.slug, 'category_id', p.category_id,
        'name_en', p.name_en, 'name_fa', p.name_fa,
        'short_description_en', p.short_description_en, 'short_description_fa', p.short_description_fa,
        'description_en', p.description_en, 'description_fa', p.description_fa,
        'price', p.price, 'currency', p.currency, 'compare_at_price', p.compare_at_price,
        'price_note_en', p.price_note_en, 'price_note_fa', p.price_note_fa,
        'minimum_quantity', p.minimum_quantity, 'package_deals', p.package_deals,
        'badge', p.badge, 'featured', p.featured, 'in_stock', p.sellable,
        'rating', p.rating, 'reviews', p.reviews, 'status', p.status,
        'created_at', p.created_at, 'updated_at', p.updated_at,
        'images', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', i.id, 'storage_path', i.storage_path, 'source_path', i.source_path,
            'alt_text_en', i.alt_text_en, 'alt_text_fa', i.alt_text_fa, 'sort_order', i.sort_order, 'is_primary', i.is_primary
          ) order by i.sort_order)
          from public.faqiri_product_images i where i.product_id=p.id and i.upload_state='ready'
        ), '[]'::jsonb),
        'variants', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', v.id, 'sku', v.sku, 'name', jsonb_build_object('en',v.label_en,'fa',v.label_fa),
            'value',v.variant_key,'price_delta',v.price_delta,'option_values',v.option_values
          ) order by v.sort_order)
          from public.faqiri_product_variants v where v.product_id=p.id and v.active
        ), '[]'::jsonb),
        'specifications', coalesce((
          select jsonb_object_agg(a.attribute_key,jsonb_build_object('en',a.value_en,'fa',a.value_fa))
          from public.faqiri_product_attributes a where a.product_id=p.id
        ), '{}'::jsonb)
      ) order by p.sort_order, p.created_at desc)
      from public_products p
    ), '[]'::jsonb),
    'categories', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'parent_id', c.parent_id, 'slug', c.slug,
        'name_en', c.name_en, 'name_fa', c.name_fa, 'icon', c.icon,
        'sort_order', c.sort_order,
        'product_count', (select count(*) from public_products p where p.category_id=c.id)
      ) order by c.sort_order, c.name_en)
      from visible_tree c join eligible_categories e on e.id=c.id
    ), '[]'::jsonb),
    'settings', coalesce((
      select jsonb_build_object('whatsapp',s.whatsapp,'hero_image',s.hero_image,
        'currency',s.currency,'accepting_orders',s.accepting_orders,
        'contact_email',s.contact_email,'contact_phone',s.contact_phone,'public_settings',s.public_settings)
      from public.faqiri_store_settings s where s.id=1
    ), jsonb_build_object('whatsapp','','hero_image','','currency','AFN','accepting_orders',false))
  );
$$;
revoke all on function public.faqiri_public_catalog() from public;
grant execute on function public.faqiri_public_catalog() to anon, authenticated;

create or replace function public.faqiri_create_order(order_input jsonb)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public, auth as $$
declare
  items jsonb;
  customer jsonb;
  request_key text;
  fingerprint text;
  existing public.faqiri_orders%rowtype;
  line jsonb;
  product_row public.faqiri_products%rowtype;
  variant_row public.faqiri_product_variants%rowtype;
  inventory_row public.faqiri_inventory%rowtype;
  item_id uuid;
  order_id uuid;
  item_qty integer;
  unit_price numeric(12,2);
  line_total numeric(12,2);
  subtotal numeric(12,2) := 0;
  deal_qty integer;
  deal_price numeric(12,2);
  valid_category boolean;
  pending_items jsonb := '[]'::jsonb;
  settings_row public.faqiri_store_settings%rowtype;
begin
  if jsonb_typeof(order_input) <> 'object' then raise exception 'invalid_order'; end if;
  items := order_input->'items';
  customer := order_input->'customer';
  request_key := btrim(coalesce(order_input->>'idempotency_key',''));
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 30 then raise exception 'invalid_items'; end if;
  if jsonb_typeof(customer) <> 'object' then raise exception 'invalid_customer'; end if;
  if length(request_key) not between 16 and 128 then raise exception 'invalid_idempotency_key'; end if;
  if length(btrim(coalesce(customer->>'name',''))) not between 1 and 120
    or length(btrim(coalesce(customer->>'phone',''))) not between 7 and 32
    or length(btrim(coalesce(customer->>'province',''))) not between 1 and 100
    or length(btrim(coalesce(customer->>'address',''))) not between 1 and 500
    or length(coalesce(customer->>'notes','')) > 1000 then raise exception 'invalid_customer'; end if;

  fingerprint := md5((order_input - 'idempotency_key')::text);
  perform pg_advisory_xact_lock(hashtextextended(request_key,0));
  select * into existing from public.faqiri_orders where idempotency_key=request_key;
  if found then
    if existing.request_hash <> fingerprint then raise exception 'idempotency_conflict'; end if;
    return jsonb_build_object(
      'id',existing.id,'order_number',existing.order_number,'total',existing.total_amount,
      'currency',existing.currency,
      'whatsapp',(select s.whatsapp from public.faqiri_store_settings s where s.id=1),
      'items',(select jsonb_agg(jsonb_build_object(
        'name_en',product_name_en_snapshot,'name_fa',product_name_fa_snapshot,
        'sku',sku_snapshot,'variant',variant_label_snapshot,'unit_price',unit_price,
        'quantity',quantity,'line_total',line_total,'currency',currency
      ) order by created_at) from public.faqiri_order_items where faqiri_order_items.order_id=existing.id),
      'status',existing.status
    );
  end if;

  select * into settings_row from public.faqiri_store_settings where id=1 for share;
  if not found or not settings_row.accepting_orders then raise exception 'orders_closed'; end if;

  for line in select value from jsonb_array_elements(items) loop
    item_qty := (line->>'quantity')::integer;
    if item_qty < 1 or item_qty > 100 then raise exception 'invalid_quantity'; end if;
    select * into product_row from public.faqiri_products where id=(line->>'product_id')::uuid for share;
    if not found or product_row.status <> 'published' then raise exception 'product_unavailable'; end if;
    if item_qty < product_row.minimum_quantity then raise exception 'below_minimum_quantity'; end if;

    with recursive ancestors(id,parent_id,active) as (
      select id,parent_id,active from public.faqiri_categories where id=product_row.category_id
      union all
      select c.id,c.parent_id,c.active from public.faqiri_categories c join ancestors a on c.id=a.parent_id
    ) select coalesce(bool_and(active),false) into valid_category from ancestors;
    if not valid_category then raise exception 'product_unavailable'; end if;

    unit_price := product_row.price;
    if nullif(line->>'variant_id','') is not null then
      select * into variant_row from public.faqiri_product_variants
        where id=(line->>'variant_id')::uuid and product_id=product_row.id and active for share;
      if not found then raise exception 'variant_unavailable'; end if;
      unit_price := unit_price + variant_row.price_delta;
    end if;

    select (d->>'qty')::integer,(d->>'price')::numeric into deal_qty,deal_price
      from jsonb_array_elements(product_row.package_deals) d limit 1;
    if coalesce(deal_qty,0) > 1 and coalesce(deal_price,0) > 0 then
      line_total := floor(item_qty::numeric/deal_qty)*deal_price + mod(item_qty,deal_qty)*unit_price;
    else
      line_total := item_qty*unit_price;
    end if;

    if nullif(line->>'variant_id','') is not null then
      select * into inventory_row from public.faqiri_inventory where variant_id=variant_row.id for update;
    else
      select * into inventory_row from public.faqiri_inventory where product_id=product_row.id for update;
    end if;
    if found then
      if inventory_row.source_availability='unavailable' then raise exception 'product_unavailable'; end if;
      if inventory_row.quantity_on_hand is not null
        and inventory_row.quantity_on_hand-inventory_row.quantity_reserved < item_qty
        and not inventory_row.allow_backorder then raise exception 'insufficient_stock'; end if;
      if inventory_row.quantity_on_hand is null and inventory_row.source_availability <> 'available'
        and not inventory_row.allow_backorder then raise exception 'product_unavailable'; end if;
      if inventory_row.quantity_on_hand is not null then
        update public.faqiri_inventory set quantity_reserved=quantity_reserved+item_qty,updated_at=now() where id=inventory_row.id;
      end if;
    elsif not product_row.source_stock_available then
      raise exception 'product_unavailable';
    end if;

    subtotal := subtotal+line_total;
    item_id := gen_random_uuid();
    pending_items := pending_items || jsonb_build_array(jsonb_build_object(
      'id',item_id,'product_id',product_row.id,'variant_id',case when nullif(line->>'variant_id','') is null then null else variant_row.id end,
      'product_name_en_snapshot',product_row.name_en,'product_name_fa_snapshot',product_row.name_fa,
      'sku_snapshot',case when nullif(line->>'variant_id','') is null then null else variant_row.sku end,
      'variant_label_snapshot',case when nullif(line->>'variant_id','') is null then null else coalesce(variant_row.label_en,'') end,
      'unit_price',unit_price,'quantity',item_qty,'line_total',line_total,'currency',product_row.currency
    ));
  end loop;

  order_id := gen_random_uuid();
  insert into public.faqiri_orders(id,idempotency_key,request_hash,status,customer_name,customer_phone,customer_province,
    customer_district,customer_address,customer_notes,currency,subtotal,delivery_amount,discount_amount,total_amount)
  values(order_id,request_key,fingerprint,'pending',btrim(customer->>'name'),btrim(customer->>'phone'),btrim(customer->>'province'),
    btrim(coalesce(customer->>'district','')),btrim(customer->>'address'),btrim(coalesce(customer->>'notes','')),
    settings_row.currency,subtotal,0,0,subtotal);

  insert into public.faqiri_order_items(order_id,product_id,variant_id,product_name_en_snapshot,product_name_fa_snapshot,
    sku_snapshot,variant_label_snapshot,unit_price,quantity,line_total,currency)
  select order_id,(x->>'product_id')::uuid,nullif(x->>'variant_id','')::uuid,x->>'product_name_en_snapshot',
    x->>'product_name_fa_snapshot',x->>'sku_snapshot',x->>'variant_label_snapshot',
    (x->>'unit_price')::numeric,(x->>'quantity')::integer,(x->>'line_total')::numeric,x->>'currency'
  from jsonb_array_elements(pending_items) x;

  insert into public.faqiri_audit_log(actor_id,action,entity,entity_id,change_data)
  values(auth.uid(),'order.created','order',order_id,jsonb_build_object('item_count',jsonb_array_length(pending_items),'total',subtotal));

  return jsonb_build_object(
    'id',order_id,
    'order_number',(select order_number from public.faqiri_orders where id=order_id),
    'total',subtotal,
    'currency',settings_row.currency,
    'whatsapp',settings_row.whatsapp,
    'items',(select jsonb_agg(jsonb_build_object(
      'name_en',product_name_en_snapshot,'name_fa',product_name_fa_snapshot,
      'sku',sku_snapshot,'variant',variant_label_snapshot,'unit_price',unit_price,
      'quantity',quantity,'line_total',line_total,'currency',currency
    ) order by created_at) from public.faqiri_order_items where faqiri_order_items.order_id=order_id),
    'status','pending'
  );
end;
$$;
revoke all on function public.faqiri_create_order(jsonb) from public;
grant execute on function public.faqiri_create_order(jsonb) to service_role;

create or replace function public.faqiri_update_order_status(order_id uuid, next_status text)
returns text language plpgsql security definer
set search_path = pg_catalog, public, auth as $$
<<faqiri_update_order_status>>
declare
  current_status text;
  allowed boolean := false;
  inventory_key uuid;
  inventory_row public.faqiri_inventory%rowtype;
  order_quantity integer;
begin
  if not public.faqiri_has_permission('orders.manage') then raise exception 'permission_denied'; end if;
  if next_status is null then raise exception 'invalid_order_transition'; end if;
  select status into current_status from public.faqiri_orders where id=order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  if next_status=current_status then return current_status; end if;
  allowed := case current_status
    when 'pending' then next_status in ('confirmed','cancelled','rejected')
    when 'confirmed' then next_status in ('processing','cancelled')
    when 'processing' then next_status in ('fulfilled','cancelled')
    else false end;
  if not allowed then raise exception 'invalid_order_transition'; end if;
  if next_status in ('cancelled','rejected','fulfilled') then
    for inventory_key in
      select distinct i.id
      from public.faqiri_inventory i
      join public.faqiri_order_items oi on oi.order_id=faqiri_update_order_status.order_id
        and ((oi.variant_id is not null and i.variant_id=oi.variant_id)
          or (oi.variant_id is null and i.product_id=oi.product_id))
      order by i.id
    loop
      select * into inventory_row from public.faqiri_inventory where id=inventory_key for update;
      if inventory_row.quantity_on_hand is not null then
        select coalesce(sum(oi.quantity),0)::integer into order_quantity
        from public.faqiri_order_items oi
        where oi.order_id=faqiri_update_order_status.order_id
          and ((inventory_row.variant_id is not null and oi.variant_id=inventory_row.variant_id)
            or (inventory_row.variant_id is null and oi.variant_id is null and oi.product_id=inventory_row.product_id));
        if inventory_row.quantity_reserved < order_quantity then raise exception 'inventory_reservation_mismatch'; end if;
        if next_status='fulfilled' and inventory_row.quantity_on_hand < order_quantity then raise exception 'insufficient_stock_at_fulfillment'; end if;
        if next_status in ('cancelled','rejected') then
          update public.faqiri_inventory set quantity_reserved=quantity_reserved-order_quantity,updated_at=now() where id=inventory_row.id;
        else
          update public.faqiri_inventory set quantity_on_hand=quantity_on_hand-order_quantity,
            quantity_reserved=quantity_reserved-order_quantity,updated_at=now() where id=inventory_row.id;
        end if;
        insert into public.faqiri_audit_log(actor_id,action,entity,entity_id,change_data)
        values(auth.uid(),case when next_status in ('cancelled','rejected') then 'inventory.order_reservation_released' else 'inventory.order_fulfilled' end,
          'inventory',inventory_row.id,jsonb_build_object('order_id',order_id,'quantity',order_quantity));
      end if;
    end loop;
  end if;
  update public.faqiri_orders set status=next_status,
    fulfillment_status=case
      when next_status in ('cancelled','rejected') then 'cancelled'
      when next_status='processing' then 'processing'
      when next_status='fulfilled' then 'delivered'
      else fulfillment_status end,
    updated_at=now() where id=order_id;
  insert into public.faqiri_audit_log(actor_id,action,entity,entity_id,change_data)
  values(auth.uid(),'order.status_changed','order',order_id,jsonb_build_object('from',current_status,'to',next_status));
  return next_status;
end;
$$;
revoke all on function public.faqiri_update_order_status(uuid,text) from public;
grant execute on function public.faqiri_update_order_status(uuid,text) to authenticated;

create or replace function public.faqiri_adjust_inventory(inventory_row_id uuid, quantity_delta integer, movement_reason text, movement_key text)
returns integer language plpgsql security definer
set search_path = pg_catalog, public, auth as $$
declare
  inv public.faqiri_inventory%rowtype;
  prior public.faqiri_inventory_movements%rowtype;
  next_quantity integer;
begin
  if not public.faqiri_has_permission('inventory.manage') then raise exception 'permission_denied'; end if;
  if quantity_delta=0 or length(btrim(movement_reason)) not between 1 and 200 or length(movement_key) not between 16 and 128 then raise exception 'invalid_adjustment'; end if;
  perform pg_advisory_xact_lock(hashtextextended(movement_key,0));
  select * into prior from public.faqiri_inventory_movements where idempotency_key=movement_key;
  if found then
    if prior.inventory_id<>inventory_row_id or prior.quantity_delta<>quantity_delta or prior.reason<>movement_reason then raise exception 'idempotency_conflict'; end if;
    select quantity_on_hand into next_quantity from public.faqiri_inventory where id=inventory_row_id;
    return next_quantity;
  end if;
  select * into inv from public.faqiri_inventory where id=inventory_row_id for update;
  if not found or inv.quantity_on_hand is null then raise exception 'inventory_count_unknown'; end if;
  next_quantity := inv.quantity_on_hand+quantity_delta;
  if next_quantity < inv.quantity_reserved then raise exception 'inventory_below_reserved'; end if;
  update public.faqiri_inventory set quantity_on_hand=next_quantity,updated_at=now() where id=inventory_row_id;
  insert into public.faqiri_inventory_movements(inventory_id,quantity_delta,reason,idempotency_key,actor_id)
  values(inventory_row_id,quantity_delta,btrim(movement_reason),movement_key,auth.uid());
  insert into public.faqiri_audit_log(actor_id,action,entity,entity_id,change_data)
  values(auth.uid(),'inventory.adjusted','inventory',inventory_row_id,jsonb_build_object('delta',quantity_delta,'reason',btrim(movement_reason)));
  return next_quantity;
end;
$$;
revoke all on function public.faqiri_adjust_inventory(uuid,integer,text,text) from public;
grant execute on function public.faqiri_adjust_inventory(uuid,integer,text,text) to authenticated;

create or replace function public.faqiri_update_order_tracking(order_id uuid, next_payment_status text, next_fulfillment_status text)
returns void language plpgsql security definer
set search_path = pg_catalog, public, auth as $$
declare
  old_payment text;
  old_fulfillment text;
  current_order_status text;
begin
  if not public.faqiri_has_permission('orders.manage') then raise exception 'permission_denied'; end if;
  if next_payment_status is null or next_payment_status not in ('unpaid','pending','paid','refunded','failed') then raise exception 'invalid_payment_status'; end if;
  if next_fulfillment_status is null or next_fulfillment_status not in ('unfulfilled','processing','shipped','delivered','returned','cancelled') then raise exception 'invalid_fulfillment_status'; end if;
  select payment_status,fulfillment_status,status into old_payment,old_fulfillment,current_order_status
    from public.faqiri_orders where id=order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  if not (case old_payment
    when 'unpaid' then next_payment_status in ('unpaid','pending','paid','failed')
    when 'pending' then next_payment_status in ('pending','paid','failed')
    when 'paid' then next_payment_status in ('paid','refunded')
    when 'failed' then next_payment_status in ('failed','pending','paid')
    when 'refunded' then next_payment_status='refunded'
    else false end) then raise exception 'invalid_payment_transition'; end if;
  if current_order_status in ('cancelled','rejected')
    and not (next_payment_status=old_payment
      or (old_payment='paid' and next_payment_status='refunded')
      or (old_payment in ('unpaid','pending') and next_payment_status='failed')) then
    raise exception 'invalid_terminal_order_payment_transition';
  end if;
  if not (case current_order_status
    when 'pending' then old_fulfillment='unfulfilled' and next_fulfillment_status='unfulfilled'
    when 'confirmed' then old_fulfillment='unfulfilled' and next_fulfillment_status='unfulfilled'
    when 'processing' then
      (old_fulfillment in ('unfulfilled','processing') and next_fulfillment_status='processing')
      or (old_fulfillment='shipped' and next_fulfillment_status='shipped')
    when 'fulfilled' then
      (old_fulfillment in ('unfulfilled','processing','shipped') and next_fulfillment_status='delivered')
      or (old_fulfillment='delivered' and next_fulfillment_status in ('delivered','returned'))
      or (old_fulfillment='returned' and next_fulfillment_status='returned')
    when 'cancelled' then old_fulfillment='cancelled' and next_fulfillment_status='cancelled'
    when 'rejected' then old_fulfillment='cancelled' and next_fulfillment_status='cancelled'
    else false end) then raise exception 'invalid_fulfillment_transition'; end if;
  if next_payment_status=old_payment and next_fulfillment_status=old_fulfillment then return; end if;
  update public.faqiri_orders set payment_status=next_payment_status,fulfillment_status=next_fulfillment_status,updated_at=now()
    where id=order_id;
  insert into public.faqiri_audit_log(actor_id,action,entity,entity_id,change_data)
  values(auth.uid(),'order.tracking_changed','order',order_id,
    jsonb_build_object('payment_from',old_payment,'payment_to',next_payment_status,
      'fulfillment_from',old_fulfillment,'fulfillment_to',next_fulfillment_status));
end;
$$;
revoke all on function public.faqiri_update_order_tracking(uuid,text,text) from public;
grant execute on function public.faqiri_update_order_tracking(uuid,text,text) to authenticated;

commit;
