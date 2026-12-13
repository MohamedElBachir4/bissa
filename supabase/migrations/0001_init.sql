-- BISSA schema, RLS, storage, and order RPC
-- Run in the Supabase SQL editor (or via supabase db push).

create extension if not exists pgcrypto;

create type public.order_status as enum (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
);

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_fr text not null,
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_fr text not null,
  description_ar text not null default '',
  description_fr text not null default '',
  price numeric(12, 2) not null check (price >= 0),
  category_id uuid references public.categories (id) on delete set null,
  main_image text not null,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  try_on_enabled boolean not null default false,
  try_on_image text,
  try_on_offset_x numeric(6, 3) not null default 0,
  try_on_offset_y numeric(6, 3) not null default -0.08,
  try_on_scale numeric(6, 3) not null default 2.4,
  try_on_rotation numeric(6, 3) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order int not null default 0
);

create table public.product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  color_name text not null,
  color_name_ar text,
  color_name_fr text,
  color_code text not null,
  available_quantity int not null default 0 check (available_quantity >= 0)
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  wilaya text not null,
  city text not null,
  full_address text not null,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers (id) on delete restrict,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  status public.order_status not null default 'pending',
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  notes text,
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  selected_color text,
  selected_color_code text,
  subtotal numeric(12, 2) not null check (subtotal >= 0)
);

create index products_active_featured_idx on public.products (is_active, is_featured);
create index products_category_idx on public.products (category_id);
create index products_slug_idx on public.products (slug);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create index product_colors_product_idx on public.product_colors (product_id);
create index customers_phone_idx on public.customers (phone);
create index orders_customer_idx on public.orders (customer_id);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index order_items_order_idx on public.order_items (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

create or replace function public.next_order_number()
returns text
language plpgsql
as $$
declare
  seq int;
  stamp text := to_char(timezone('utc', now()), 'YYYYMMDD');
begin
  select count(*) + 1 into seq
  from public.orders
  where created_at::date = timezone('utc', now())::date;
  return 'BISSA-' || stamp || '-' || lpad(seq::text, 4, '0');
end;
$$;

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
      if v_color.available_quantity < v_qty then
        raise exception 'out_of_stock';
      end if;
      update public.product_colors
        set available_quantity = available_quantity - v_qty
        where id = v_color.id;
      v_color_label := coalesce(v_color.color_name_ar, v_color.color_name);
      v_color_code := v_color.color_code;
    end if;

    if v_product.stock_quantity < v_qty then
      raise exception 'out_of_stock';
    end if;

    update public.products
      set stock_quantity = stock_quantity - v_qty
      where id = v_product.id;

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

  update public.orders set total_amount = v_total where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total,
    'duplicate', false
  );
end;
$$;

revoke all on function public.create_order(text, text, text, text, text, text, jsonb, uuid) from public;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb, uuid) to anon, authenticated;

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_colors enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy categories_public_read on public.categories
  for select using (is_active = true or public.is_admin());
create policy categories_admin_write on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy products_public_read on public.products
  for select using (is_active = true or public.is_admin());
create policy products_admin_write on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy product_images_public_read on public.product_images
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );
create policy product_images_admin_write on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy product_colors_public_read on public.product_colors
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );
create policy product_colors_admin_write on public.product_colors
  for all using (public.is_admin()) with check (public.is_admin());

create policy customers_admin_read on public.customers
  for select using (public.is_admin());
create policy customers_admin_write on public.customers
  for all using (public.is_admin()) with check (public.is_admin());

create policy orders_admin_read on public.orders
  for select using (public.is_admin());
create policy orders_admin_update on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy order_items_admin_read on public.order_items
  for select using (public.is_admin());

create policy admin_users_self_read on public.admin_users
  for select using (auth.uid() = user_id or public.is_admin());

insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('try-on-images', 'try-on-images', true)
on conflict (id) do nothing;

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

alter publication supabase_realtime add table public.orders;
