-- =============================================================================
-- EXECUTE THIS ENTIRE FILE NOW in the Supabase SQL Editor
-- Project: https://supabase.com/dashboard/project/abyakqigganezywnohcq/sql/new
-- Run as a single query (one paste, then Run).
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

grant select on table
  public.categories,
  public.products,
  public.product_images,
  public.product_colors
to anon, authenticated, service_role;

grant select, insert, update, delete on table
  public.categories,
  public.products,
  public.product_images,
  public.product_colors,
  public.customers,
  public.orders,
  public.order_items,
  public.admin_users
to authenticated, service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.next_order_number() to anon, authenticated, service_role;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb, uuid) to anon, authenticated, service_role;

alter table public.orders replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

create or replace function public.create_order(
  p_full_name text,
  p_phone text,
  p_wilaya text,
  p_city text,
  p_full_address text,
  p_notes text,
  p_items jsonb,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_total numeric(12, 2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_color public.product_colors%rowtype;
  v_qty int;
  v_color_id uuid;
  v_color_code text;
  v_unit numeric(12, 2);
  v_name text;
  v_color_label text;
  v_existing public.orders%rowtype;
  v_stock int;
begin
  if p_idempotency_key is not null then
    select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
    if found then
      return jsonb_build_object(
        'id', v_existing.id,
        'order_number', v_existing.order_number,
        'total_amount', v_existing.total_amount,
        'duplicate', true
      );
    end if;
  end if;

  if length(trim(coalesce(p_full_name, ''))) < 2 then
    raise exception 'invalid_name';
  end if;
  if p_phone !~ '^(?:\+213|0)[5-7][0-9]{8}$' then
    raise exception 'invalid_phone';
  end if;
  if length(trim(coalesce(p_wilaya, ''))) < 2
     or length(trim(coalesce(p_city, ''))) < 2
     or length(trim(coalesce(p_full_address, ''))) < 6 then
    raise exception 'invalid_address';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart';
  end if;
  if jsonb_array_length(p_items) > 30 then
    raise exception 'cart_too_large';
  end if;

  insert into public.customers (full_name, phone, wilaya, city, full_address)
  values (
    trim(p_full_name),
    p_phone,
    trim(p_wilaya),
    trim(p_city),
    trim(p_full_address)
  )
  returning id into v_customer_id;

  v_order_id := gen_random_uuid();
  v_order_number := public.next_order_number();

  insert into public.orders (
    id, order_number, customer_id, total_amount, status, payment_method, notes, idempotency_key
  ) values (
    v_order_id,
    v_order_number,
    v_customer_id,
    0,
    'pending',
    'cod',
    nullif(trim(coalesce(p_notes, '')), ''),
    p_idempotency_key
  );

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    if v_qty < 1 or v_qty > 20 then
      raise exception 'invalid_quantity';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    if not found or v_product.is_active is not true then
      raise exception 'product_unavailable';
    end if;

    v_color_id := nullif(v_item->>'color_id', '')::uuid;
    v_color_label := null;
    v_color_code := null;
    v_unit := v_product.price;
    v_name := v_product.name_ar || ' / ' || v_product.name_fr;

    if v_color_id is not null then
      select * into v_color
      from public.product_colors
      where id = v_color_id and product_id = v_product.id
      for update;
      if not found then
        raise exception 'color_unavailable';
      end if;
      update public.product_colors
        set available_quantity = available_quantity - v_qty
        where id = v_color.id and available_quantity >= v_qty;
      if not found then
        raise exception 'out_of_stock';
      end if;
      v_color_label := coalesce(v_color.color_name_ar, v_color.color_name);
      v_color_code := v_color.color_code;
    end if;

    update public.products
      set stock_quantity = stock_quantity - v_qty
      where id = v_product.id and stock_quantity >= v_qty
      returning stock_quantity into v_stock;
    if not found then
      raise exception 'out_of_stock';
    end if;

    v_total := v_total + (v_unit * v_qty);

    insert into public.order_items (
      order_id, product_id, product_name, quantity, unit_price, selected_color, selected_color_code, subtotal
    ) values (
      v_order_id,
      v_product.id,
      v_name,
      v_qty,
      v_unit,
      v_color_label,
      v_color_code,
      v_unit * v_qty
    );
  end loop;

  if v_total <= 0 then
    raise exception 'invalid_total';
  end if;

  update public.orders set total_amount = v_total where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total,
    'duplicate', false
  );
end;
$$;

grant execute on function public.create_order(text, text, text, text, text, text, jsonb, uuid) to anon, authenticated, service_role;

insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('try-on-images', 'try-on-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists storage_public_read on storage.objects;
drop policy if exists storage_admin_insert on storage.objects;
drop policy if exists storage_admin_update on storage.objects;
drop policy if exists storage_admin_delete on storage.objects;

create policy storage_public_read on storage.objects
  for select using (bucket_id in ('product-images', 'category-images', 'try-on-images'));

create policy storage_admin_insert on storage.objects
  for insert with check (
    bucket_id in ('product-images', 'category-images', 'try-on-images')
    and public.is_admin()
  );

create policy storage_admin_update on storage.objects
  for update using (
    bucket_id in ('product-images', 'category-images', 'try-on-images')
    and public.is_admin()
  );

create policy storage_admin_delete on storage.objects
  for delete using (
    bucket_id in ('product-images', 'category-images', 'try-on-images')
    and public.is_admin()
  );

notify pgrst, 'reload schema';
notify pgrst, 'reload config';
