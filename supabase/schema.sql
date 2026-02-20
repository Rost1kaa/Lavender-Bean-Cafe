-- Lavender Bean Cafe - Supabase schema + RLS

create extension if not exists pgcrypto;

create type public.role as enum ('admin', 'user');
create type public.currency as enum ('GEL');
create type public.order_status as enum ('pending', 'paid', 'preparing', 'delivered', 'cancelled');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  "fullName" text not null,
  role public.role not null default 'user',
  phone text,
  "deliveryNotes" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ka text not null,
  name_en text not null,
  slug text not null unique,
  "sortOrder" integer not null default 0,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title_ka text not null,
  title_en text not null,
  description_ka text not null,
  description_en text not null,
  allergens_ka text,
  allergens_en text,
  ingredients_ka text,
  ingredients_en text,
  price numeric(10,2) not null,
  currency public.currency not null default 'GEL',
  "categoryId" uuid not null references public.categories(id) on delete restrict,
  slug text not null unique,
  "imageUrls" text[] not null default '{}',
  "isAvailable" boolean not null default true,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'pending',
  "totalAmount" numeric(10,2) not null,
  currency public.currency not null default 'GEL',
  "stripeSessionId" text unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  "orderId" uuid not null references public.orders(id) on delete cascade,
  "productId" uuid not null references public.products(id) on delete restrict,
  "titleSnapshot_ka" text not null,
  "titleSnapshot_en" text not null,
  "priceSnapshot" numeric(10,2) not null,
  quantity integer not null check (quantity > 0)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  "isRead" boolean not null default false,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.auth_rate_limits (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  count integer not null default 0,
  first_attempt_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products("categoryId");
create index if not exists idx_orders_user on public.orders("userId");
create index if not exists idx_order_items_order on public.order_items("orderId");
create index if not exists idx_order_items_product on public.order_items("productId");
create index if not exists idx_auth_rate_limits_key_blocked_until
  on public.auth_rate_limits(key, blocked_until);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new."updatedAt" = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, "fullName", role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, ''), '@', 1), 'Cafe User'),
    'user'
  )
  on conflict (id) do update
  set email = excluded.email,
      "fullName" = coalesce(public.profiles."fullName", excluded."fullName");

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.messages enable row level security;

-- Profiles: user can read/update own profile, admin can read all
create policy "profiles_select_own_or_admin"
on public.profiles
for select
using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
on public.profiles
for update
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy "profiles_insert_self_or_admin"
on public.profiles
for insert
with check (id = auth.uid() or public.is_admin());

-- Categories: public read, admin write
create policy "categories_public_read"
on public.categories
for select
using (true);

create policy "categories_admin_insert"
on public.categories
for insert
to authenticated
with check (public.is_admin());

create policy "categories_admin_update"
on public.categories
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "categories_admin_delete"
on public.categories
for delete
to authenticated
using (public.is_admin());

-- Products: public read, admin write
create policy "products_public_read"
on public.products
for select
using (true);

create policy "products_admin_insert"
on public.products
for insert
to authenticated
with check (public.is_admin());

create policy "products_admin_update"
on public.products
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "products_admin_delete"
on public.products
for delete
to authenticated
using (public.is_admin());

-- Messages: public create, admin read/update
create policy "messages_public_insert"
on public.messages
for insert
with check (true);

create policy "messages_admin_read"
on public.messages
for select
to authenticated
using (public.is_admin());

create policy "messages_admin_update"
on public.messages
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Orders: authenticated users create/read own, admin read/update all
create policy "orders_user_insert_own"
on public.orders
for insert
to authenticated
with check ("userId" = auth.uid());

create policy "orders_user_read_own"
on public.orders
for select
to authenticated
using ("userId" = auth.uid() or public.is_admin());

create policy "orders_admin_update"
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Order items: allow read own orders, allow inserting own order items, admin full read/write
create policy "order_items_read_own_or_admin"
on public.order_items
for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.orders o
    where o.id = "orderId"
      and o."userId" = auth.uid()
  )
);

create policy "order_items_insert_own_or_admin"
on public.order_items
for insert
to authenticated
with check (
  public.is_admin()
  or exists (
    select 1
    from public.orders o
    where o.id = "orderId"
      and o."userId" = auth.uid()
  )
);

create policy "order_items_admin_update"
on public.order_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "order_items_admin_delete"
on public.order_items
for delete
to authenticated
using (public.is_admin());
