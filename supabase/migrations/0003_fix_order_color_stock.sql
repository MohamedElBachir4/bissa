-- Fix checkout failing when product stock > 0 but color available_quantity was left at 0.
-- Also restore stock for the live catalog product after a test order.

-- 1) Sync color qty with product stock when color was never set
update public.product_colors pc
set available_quantity = p.stock_quantity
from public.products p
where pc.product_id = p.id
  and pc.available_quantity <= 0
  and p.stock_quantity > 0;

-- 2) Restore the bag product so checkout works again
update public.products
set stock_quantity = greatest(stock_quantity, 1),
    is_active = true
where id = '4e733c43-40ab-4c28-9e4a-efdb5e5b8bbe';

update public.product_colors
set available_quantity = greatest(available_quantity, 1)
where id = '7070ef1a-7fba-40f3-add1-7fbff1317035';

-- 3) Harden create_order: if color stock is too low but product stock covers the qty, top up color first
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

      -- Admin often leaves color qty at 0 while product stock is set; align before deducting.
      if v_color.available_quantity < v_qty and v_product.stock_quantity >= v_qty then
        update public.product_colors
          set available_quantity = v_product.stock_quantity
          where id = v_color.id;
        v_color.available_quantity := v_product.stock_quantity;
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
