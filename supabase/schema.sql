-- STIMART LUXURY — Supabase PostgreSQL Schema & Row-Level Security
-- Run this SQL in your Supabase Project -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  price numeric(12, 2) not null check (price >= 0),
  wholesale_price numeric(12, 2) not null check (wholesale_price >= 0),
  wholesale_min_qty integer not null default 10 check (wholesale_min_qty >= 1),
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  description text not null default '',
  image_url text not null default '',
  stock integer not null default 0 check (stock >= 0),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text default '',
  delivery_address text not null,
  city text not null,
  state text not null,
  delivery_method text not null,
  delivery_fee numeric(12, 2) not null default 0,
  subtotal numeric(12, 2) not null,
  total numeric(12, 2) not null,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled')),
  items jsonb not null default '[]'::jsonb,
  notes text default '',
  created_at timestamptz not null default now()
);

-- 4. Store Settings (singleton row)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '',
  business_email text not null default 'concierge@stimartluxury.com',
  location_label text not null default 'Port Harcourt, Rivers State, Nigeria',
  instagram_url text not null default 'https://instagram.com/stimartluxury',
  facebook_url text not null default 'https://facebook.com/stimartluxury',
  tiktok_url text not null default 'https://tiktok.com/@stimartluxury',
  updated_at timestamptz not null default now()
);

-- 5. Contact & Wholesale Inquiries
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text default '',
  subject text not null default 'General Inquiry',
  message text not null,
  inquiry_type text not null default 'contact' check (inquiry_type in ('contact', 'wholesale')),
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;
alter table public.contact_messages enable row level security;

-- Public read access for storefront catalog & settings
create policy "Public can view active categories"
  on public.categories for select using (true);

create policy "Public can view products"
  on public.products for select using (true);

create policy "Public can view store settings"
  on public.store_settings for select using (true);

-- Public checkout and contact submissions
create policy "Public can create orders"
  on public.orders for insert with check (true);

create policy "Public can submit contact or wholesale messages"
  on public.contact_messages for insert with check (true);

-- Authenticated admin users can manage all store data
create policy "Authenticated admins manage categories"
  on public.categories for all to authenticated using (true) with check (true);

create policy "Authenticated admins manage products"
  on public.products for all to authenticated using (true) with check (true);

create policy "Authenticated admins read and update orders"
  on public.orders for select to authenticated using (true);

create policy "Authenticated admins update orders"
  on public.orders for update to authenticated using (true) with check (true);

create policy "Authenticated admins manage store settings"
  on public.store_settings for all to authenticated using (true) with check (true);

create policy "Authenticated admins read contact messages"
  on public.contact_messages for select to authenticated using (true);

-- Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read access to product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated upload to product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images');
