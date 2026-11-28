-- =====================================================================
-- Tienda de ropa (Perú, PEN) — esquema Supabase / Postgres
-- Ejecutar en: Supabase Dashboard > SQL Editor (o `supabase db push`)
-- Idempotente en lo posible (if not exists / or replace).
-- =====================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ---------- Tipos ----------
do $$ begin
  create type order_status as enum ('pendiente','pagado','preparando','en_camino','entregado','cancelado','rechazado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('tarjeta','yape','pagoefectivo','contraentrega');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('cliente','admin');
exception when duplicate_object then null; end $$;

-- ---------- Perfiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  dni text,
  role user_role not null default 'cliente',
  created_at timestamptz not null default now()
);

-- Crea el perfil automáticamente al registrarse
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: ¿el usuario actual es admin?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Envío por distrito ----------
create table if not exists public.shipping_zones (
  id serial primary key,
  distrito text not null unique,
  provincia text not null default 'Lima',
  price numeric(10,2) not null check (price >= 0),
  eta_days int not null default 2,
  active boolean not null default true
);

-- ---------- Direcciones ----------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text default 'Casa',
  recipient text not null,
  phone text not null,
  line1 text not null,
  reference text,
  distrito text not null,
  provincia text not null default 'Lima',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses(user_id);

-- ---------- Catálogo ----------
create table if not exists public.categories (
  id text primary key,                 -- 'mujer' | 'hombre' | 'ninos' | 'accesorios'
  name text not null,
  image text,
  sort int not null default 0
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  brand text not null default '',
  category_id text not null references public.categories(id) on update cascade,
  price numeric(10,2) not null check (price >= 0),
  compare_at numeric(10,2) check (compare_at is null or compare_at >= 0),
  description text not null default '',
  rating numeric(2,1) not null default 0,
  reviews_count int not null default 0,
  tags text[] not null default '{}',   -- 'nuevo','top','oferta'
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id) where active;
create index if not exists products_name_trgm on public.products using gin (name gin_trgm_ops);
create index if not exists products_tags_idx on public.products using gin (tags);

create table if not exists public.product_images (
  id bigserial primary key,
  product_id text not null references public.products(id) on delete cascade,
  url text not null,
  sort int not null default 0
);
create index if not exists product_images_product_idx on public.product_images(product_id, sort);

create table if not exists public.variants (
  sku text primary key,
  product_id text not null references public.products(id) on delete cascade,
  size text not null,
  color text not null,
  color_hex text not null default '#000000',
  stock int not null default 0 check (stock >= 0),
  unique (product_id, size, color)
);
create index if not exists variants_product_idx on public.variants(product_id);

-- ---------- Cupones ----------
create table if not exists public.coupons (
  code text primary key,               -- guardar en MAYÚSCULAS
  percent int not null check (percent between 1 and 100),
  label text not null default '',
  min_subtotal numeric(10,2) not null default 0,
  max_uses int,                        -- null = ilimitado
  uses int not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true
);

-- ---------- Carrito (opcional, para sincronizar entre dispositivos) ----------
create table if not exists public.cart_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null references public.variants(sku) on delete cascade,
  qty int not null check (qty > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, sku)
);

-- ---------- Pedidos ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  status order_status not null default 'pendiente',
  payment_method payment_method not null,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  coupon_code text references public.coupons(code),
  -- snapshot de la dirección al momento de comprar
  address jsonb not null,
  distrito text not null,
  email text,
  mp_preference_id text,
  stock_applied boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);
create index if not exists orders_status_idx on public.orders(status);

create table if not exists public.order_items (
  id bigserial primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  sku text not null references public.variants(sku),
  name text not null,
  size text not null,
  color text not null,
  image text,
  unit_price numeric(10,2) not null,
  qty int not null check (qty > 0)
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------- Pagos ----------
create table if not exists public.payments (
  id bigserial primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'mercadopago',  -- 'mercadopago' | 'culqi'
  provider_payment_id text,
  status text not null,               -- approved, pending, rejected, in_process...
  status_detail text,
  method text,                        -- payment_method_id de MP (visa, yape, pagoefectivo_atm...)
  amount numeric(10,2),
  raw jsonb,
  created_at timestamptz not null default now(),
  unique (provider, provider_payment_id)
);
create index if not exists payments_order_idx on public.payments(order_id);

-- ---------- Reseñas y favoritos ----------
create table if not exists public.reviews (
  id bigserial primary key,
  product_id text not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create index if not exists reviews_product_idx on public.reviews(product_id);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------- updated_at ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------- Rating agregado ----------
create or replace function public.refresh_product_rating() returns trigger
language plpgsql security definer set search_path = public as $$
declare pid text := coalesce(new.product_id, old.product_id);
begin
  update public.products p set
    rating = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where product_id = pid), 0),
    reviews_count = (select count(*) from public.reviews where product_id = pid)
  where p.id = pid;
  return null;
end $$;
drop trigger if exists reviews_rating on public.reviews;
create trigger reviews_rating after insert or update or delete on public.reviews
  for each row execute function public.refresh_product_rating();

-- ---------- Descontar stock al pagar ----------
-- Se dispara cuando un pedido pasa a 'pagado'. stock_applied evita doble descuento
-- si el webhook llega repetido. Si no alcanza stock, se deja en 0 (la venta ya se cobró;
-- el admin debe resolver) — cambia greatest() por un raise si prefieres fallar.
create or replace function public.apply_stock_on_paid() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'pagado' and coalesce(old.status::text, '') <> 'pagado' and not new.stock_applied then
    update public.variants v
       set stock = greatest(v.stock - oi.qty, 0)
      from (select sku, sum(qty) qty from public.order_items where order_id = new.id group by sku) oi
     where v.sku = oi.sku;

    if new.coupon_code is not null then
      update public.coupons set uses = uses + 1 where code = new.coupon_code;
    end if;

    new.stock_applied := true;
    new.paid_at := coalesce(new.paid_at, now());
  end if;
  return new;
end $$;
drop trigger if exists orders_stock_on_paid on public.orders;
create trigger orders_stock_on_paid before update of status on public.orders
  for each row execute function public.apply_stock_on_paid();

-- Validar cupón (usable desde el cliente vía rpc)
create or replace function public.validate_coupon(p_code text, p_subtotal numeric default 0)
returns table (code text, percent int, label text)
language sql stable security definer set search_path = public as $$
  select c.code, c.percent, c.label from public.coupons c
   where c.code = upper(trim(p_code)) and c.active
     and (c.starts_at is null or c.starts_at <= now())
     and (c.expires_at is null or c.expires_at > now())
     and (c.max_uses is null or c.uses < c.max_uses)
     and p_subtotal >= c.min_subtotal;
$$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.addresses      enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.variants       enable row level security;
alter table public.coupons        enable row level security;
alter table public.cart_items     enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.payments       enable row level security;
alter table public.reviews        enable row level security;
alter table public.favorites      enable row level security;
alter table public.shipping_zones enable row level security;

-- Limpia políticas previas para re-ejecutar el script
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Perfiles: cada uno el suyo (no puede auto-promoverse a admin)
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy profiles_admin on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Catálogo: lectura pública, escritura admin
create policy categories_read on public.categories for select using (true);
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy products_read on public.products for select using (active or public.is_admin());
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy product_images_read on public.product_images for select using (true);
create policy product_images_admin on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy variants_read on public.variants for select using (true);
create policy variants_admin on public.variants for all using (public.is_admin()) with check (public.is_admin());
create policy shipping_read on public.shipping_zones for select using (true);
create policy shipping_admin on public.shipping_zones for all using (public.is_admin()) with check (public.is_admin());

-- Cupones: no se listan públicamente (usar rpc validate_coupon); solo admin
create policy coupons_admin on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- Datos propios del usuario
create policy addresses_own on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy addresses_admin on public.addresses for select using (public.is_admin());
create policy cart_own on public.cart_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy favorites_own on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Pedidos: el usuario solo LEE los suyos. Se crean/actualizan desde Edge Functions
-- con service_role (que se salta RLS), así el cliente nunca fija precios ni estados.
create policy orders_read_own on public.orders for select using (user_id = auth.uid());
create policy orders_admin on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy order_items_read_own on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy order_items_admin on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy payments_read_own on public.payments for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy payments_admin on public.payments for all using (public.is_admin()) with check (public.is_admin());

-- Reseñas: lectura pública, cada usuario gestiona la suya
create policy reviews_read on public.reviews for select using (true);
create policy reviews_write_own on public.reviews for insert with check (user_id = auth.uid());
create policy reviews_update_own on public.reviews for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy reviews_delete_own on public.reviews for delete using (user_id = auth.uid() or public.is_admin());

grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
