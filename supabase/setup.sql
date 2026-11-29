-- KEEUS — setup completo do banco (gerado por scripts/generate-seed.mjs)
-- Cole no Supabase → SQL Editor → Run. Pode rodar de novo sem perder pedidos ou estoque.

-- ════════ 001_commerce.sql ════════
-- Keeus commerce foundation — apply in Supabase SQL editor or via CLI
-- Stock policy: reserved soft-hold on pending_payment; decrement stock only on paid.

create extension if not exists "pgcrypto";

create table if not exists products (
  id integer primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  brand text not null default 'Keeus',
  price numeric(10,2) not null,
  installment_price numeric(10,2),
  installments integer default 4,
  is_new boolean default false,
  is_limited_edition boolean default false,
  colors jsonb default '[]'::jsonb,
  description text,
  image text,
  gallery jsonb default '[]'::jsonb,
  original_price numeric(10,2),
  created_at timestamptz not null default now()
);

create table if not exists product_variants (
  id bigserial primary key,
  product_id integer not null references products(id) on delete cascade,
  slug text not null,
  size integer not null,
  sku text not null unique,
  stock integer not null default 0 check (stock >= 0),
  reserved integer not null default 0 check (reserved >= 0),
  unique (slug, size)
);

create index if not exists product_variants_slug_idx on product_variants (slug);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  access_token text not null,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','cancelled','fulfilled','refunded')),
  customer jsonb not null,
  subtotal numeric(10,2) not null,
  shipping_price numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  shipping jsonb,
  mercadopago_preference_id text,
  mercadopago_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_status_idx on orders (status);
create index if not exists orders_created_idx on orders (created_at desc);

create table if not exists order_items (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  slug text not null,
  product_id integer not null,
  name text not null,
  size integer not null,
  sku text not null,
  qty integer not null check (qty > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null
);

create index if not exists order_items_order_idx on order_items (order_id);

-- RLS: service role bypasses; lock down anon by default
alter table products enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table customers enable row level security;

-- No public policies — API uses service role key server-side only.

-- ════════ 002_seed_products.sql ════════
-- Auto-generated seed from src/lib/products.ts
begin;

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (1, 'bahamas-cafe-cafe', 'Keeus Bahamas Café', 'slides', 'Keeus', 149.9, 37.48, 4, true, false, '["#8B7355","#1A1A1A"]'::jsonb, 'Slide de faixa larga na cor café. Palmilha anatômica de EVA, solado que não derrapa. Usa no dia a dia, no trabalho e em casa — combina com roupa clara e escura.', '/assets/real/produtos/bahamas-cafe-cafe/2k-v2/1.png', '["/assets/real/produtos/bahamas-cafe-cafe/2k-v2/1.png","/assets/real/produtos/bahamas-cafe-cafe/2k-v2/2.png","/assets/real/produtos/bahamas-cafe-cafe/2k-v2/3.png","/assets/real/produtos/bahamas-cafe-cafe/2k-v2/4.png"]'::jsonb, 179.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 35, 'KEEUS-BAHAMAS-CAFE-CAFE-35', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 36, 'KEEUS-BAHAMAS-CAFE-CAFE-36', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 37, 'KEEUS-BAHAMAS-CAFE-CAFE-37', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 38, 'KEEUS-BAHAMAS-CAFE-CAFE-38', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 39, 'KEEUS-BAHAMAS-CAFE-CAFE-39', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 40, 'KEEUS-BAHAMAS-CAFE-CAFE-40', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 41, 'KEEUS-BAHAMAS-CAFE-CAFE-41', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 42, 'KEEUS-BAHAMAS-CAFE-CAFE-42', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 43, 'KEEUS-BAHAMAS-CAFE-CAFE-43', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (1, 'bahamas-cafe-cafe', 44, 'KEEUS-BAHAMAS-CAFE-CAFE-44', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (2, 'bahamas-preto-azul', 'Keeus Bahamas Preto Azul', 'slides', 'Keeus', 149.9, 37.48, 4, true, false, '["#1A1A1A","#003399"]'::jsonb, 'Slide de faixa larga preto com detalhe azul. Mesma palmilha anatômica dos outros Bahamas, solado de boa aderência. Vai bem na rua e no pós-banho.', '/assets/real/produtos/bahamas-preto-azul/2k-v2/keeus-4511-bahamas-preto-azul-bco-pto-1.png', '["/assets/real/produtos/bahamas-preto-azul/2k-v2/keeus-4511-bahamas-preto-azul-bco-pto-1.png","/assets/real/produtos/bahamas-preto-azul/2k-v2/keeus-4511-bahamas-preto-azul-bco-pto-2.png","/assets/real/produtos/bahamas-preto-azul/2k-v2/keeus-4511-bahamas-preto-azul-bco-pto-34511-bahamas-cafe-cafe-bco-laranja-3.png","/assets/real/produtos/bahamas-preto-azul/2k-v2/keeus-4511-bahamas-preto-azul-bco-pto-4-bahamas-cafe-cafe-bco-laranja-4.png"]'::jsonb, 179.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 35, 'KEEUS-BAHAMAS-PRETO-AZUL-35', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 36, 'KEEUS-BAHAMAS-PRETO-AZUL-36', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 37, 'KEEUS-BAHAMAS-PRETO-AZUL-37', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 38, 'KEEUS-BAHAMAS-PRETO-AZUL-38', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 39, 'KEEUS-BAHAMAS-PRETO-AZUL-39', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 40, 'KEEUS-BAHAMAS-PRETO-AZUL-40', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 41, 'KEEUS-BAHAMAS-PRETO-AZUL-41', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 42, 'KEEUS-BAHAMAS-PRETO-AZUL-42', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 43, 'KEEUS-BAHAMAS-PRETO-AZUL-43', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (2, 'bahamas-preto-azul', 44, 'KEEUS-BAHAMAS-PRETO-AZUL-44', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (3, 'bahamas-preto-preto', 'Keeus Bahamas Preto', 'slides', 'Keeus', 139.9, 34.98, 4, false, false, '["#1A1A1A"]'::jsonb, 'O Bahamas todo preto. Faixa larga, palmilha anatômica de EVA, solado antiderrapante. É o modelo mais discreto da linha — serve pra tudo, sem chamar atenção.', '/assets/real/produtos/bahamas-preto-preto/2k-v2/1.png', '["/assets/real/produtos/bahamas-preto-preto/2k-v2/1.png","/assets/real/produtos/bahamas-preto-preto/2k-v2/2.png","/assets/real/produtos/bahamas-preto-preto/2k-v2/3.png","/assets/real/produtos/bahamas-preto-preto/2k-v2/4.png"]'::jsonb, null)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 35, 'KEEUS-BAHAMAS-PRETO-PRETO-35', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 36, 'KEEUS-BAHAMAS-PRETO-PRETO-36', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 37, 'KEEUS-BAHAMAS-PRETO-PRETO-37', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 38, 'KEEUS-BAHAMAS-PRETO-PRETO-38', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 39, 'KEEUS-BAHAMAS-PRETO-PRETO-39', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 40, 'KEEUS-BAHAMAS-PRETO-PRETO-40', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 41, 'KEEUS-BAHAMAS-PRETO-PRETO-41', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 42, 'KEEUS-BAHAMAS-PRETO-PRETO-42', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 43, 'KEEUS-BAHAMAS-PRETO-PRETO-43', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 44, 'KEEUS-BAHAMAS-PRETO-PRETO-44', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (3, 'bahamas-preto-preto', 45, 'KEEUS-BAHAMAS-PRETO-PRETO-45', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (4, 'malibu-cafe-cafe', 'Keeus Malibu Café', 'flipflops', 'Keeus', 129.9, 32.48, 4, true, false, '["#8B7355","#1A1A1A"]'::jsonb, 'Chinelo de dedo com tira na cor café. Tira de TPU flexível, palmilha anatômica e solado macio. Feito pra praia, piscina e dia quente.', '/assets/real/produtos/malibu-cafe-cafe/2k-v2/1.png', '["/assets/real/produtos/malibu-cafe-cafe/2k-v2/1.png","/assets/real/produtos/malibu-cafe-cafe/2k-v2/2.png","/assets/real/produtos/malibu-cafe-cafe/2k-v2/3.png","/assets/real/produtos/malibu-cafe-cafe/2k-v2/4.png"]'::jsonb, 149.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 34, 'KEEUS-MALIBU-CAFE-CAFE-34', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 35, 'KEEUS-MALIBU-CAFE-CAFE-35', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 36, 'KEEUS-MALIBU-CAFE-CAFE-36', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 37, 'KEEUS-MALIBU-CAFE-CAFE-37', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 38, 'KEEUS-MALIBU-CAFE-CAFE-38', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 39, 'KEEUS-MALIBU-CAFE-CAFE-39', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 40, 'KEEUS-MALIBU-CAFE-CAFE-40', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 41, 'KEEUS-MALIBU-CAFE-CAFE-41', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 42, 'KEEUS-MALIBU-CAFE-CAFE-42', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (4, 'malibu-cafe-cafe', 43, 'KEEUS-MALIBU-CAFE-CAFE-43', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (5, 'malibu-preto-preto', 'Keeus Malibu Preto', 'flipflops', 'Keeus', 119.9, 29.98, 4, false, false, '["#1A1A1A"]'::jsonb, 'O chinelo de dedo preto da linha. Tira anatômica de TPU, palmilha de EVA macia, solado antiderrapante. Leve, seca rápido e não faz barulho no pé.', '/assets/real/produtos/malibu-preto-preto/2k-v2/1.png', '["/assets/real/produtos/malibu-preto-preto/2k-v2/1.png","/assets/real/produtos/malibu-preto-preto/2k-v2/2.png","/assets/real/produtos/malibu-preto-preto/2k-v2/3.png","/assets/real/produtos/malibu-preto-preto/2k-v2/4.png"]'::jsonb, null)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 34, 'KEEUS-MALIBU-PRETO-PRETO-34', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 35, 'KEEUS-MALIBU-PRETO-PRETO-35', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 36, 'KEEUS-MALIBU-PRETO-PRETO-36', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 37, 'KEEUS-MALIBU-PRETO-PRETO-37', 6, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 38, 'KEEUS-MALIBU-PRETO-PRETO-38', 6, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 39, 'KEEUS-MALIBU-PRETO-PRETO-39', 6, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 40, 'KEEUS-MALIBU-PRETO-PRETO-40', 6, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 41, 'KEEUS-MALIBU-PRETO-PRETO-41', 6, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 42, 'KEEUS-MALIBU-PRETO-PRETO-42', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 43, 'KEEUS-MALIBU-PRETO-PRETO-43', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (5, 'malibu-preto-preto', 44, 'KEEUS-MALIBU-PRETO-PRETO-44', 5, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (6, 'malibu-mel-cafe', 'Keeus Malibu Mel Café', 'flipflops', 'Keeus', 129.9, 32.48, 4, true, false, '["#D4A574","#8B7355"]'::jsonb, 'Chinelo de dedo com tira mel e base café. Tira de TPU flexível, palmilha anatômica e solado macio. A combinação mais vendida da linha Malibu.', '/assets/real/produtos/malibu-mel-cafe/2k-v2/1.png', '["/assets/real/produtos/malibu-mel-cafe/2k-v2/1.png","/assets/real/produtos/malibu-mel-cafe/2k-v2/2.png","/assets/real/produtos/malibu-mel-cafe/2k-v2/3.png","/assets/real/produtos/malibu-mel-cafe/2k-v2/4.png"]'::jsonb, 149.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 34, 'KEEUS-MALIBU-MEL-CAFE-34', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 35, 'KEEUS-MALIBU-MEL-CAFE-35', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 36, 'KEEUS-MALIBU-MEL-CAFE-36', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 37, 'KEEUS-MALIBU-MEL-CAFE-37', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 38, 'KEEUS-MALIBU-MEL-CAFE-38', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 39, 'KEEUS-MALIBU-MEL-CAFE-39', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 40, 'KEEUS-MALIBU-MEL-CAFE-40', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 41, 'KEEUS-MALIBU-MEL-CAFE-41', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 42, 'KEEUS-MALIBU-MEL-CAFE-42', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (6, 'malibu-mel-cafe', 43, 'KEEUS-MALIBU-MEL-CAFE-43', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (7, 'malibu-cafe-cafe-meli', 'Keeus Malibu Café Meli', 'flipflops', 'Keeus', 139.9, 34.98, 4, true, false, '["#8B7355","#C4956A"]'::jsonb, 'O Malibu com detalhe laranja Keeus. Mesmo caimento e mesma palmilha dos outros Malibu, com um toque de cor na tira. Edição especial da coleção.', '/assets/real/produtos/malibu-cafe-cafe-meli/2k-v2/1.png', '["/assets/real/produtos/malibu-cafe-cafe-meli/2k-v2/1.png","/assets/real/produtos/malibu-cafe-cafe-meli/2k-v2/2.png","/assets/real/produtos/malibu-cafe-cafe-meli/2k-v2/3.png","/assets/real/produtos/malibu-cafe-cafe-meli/2k-v2/4.png"]'::jsonb, 159.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 34, 'KEEUS-MALIBU-CAFE-CAFE-MELI-34', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 35, 'KEEUS-MALIBU-CAFE-CAFE-MELI-35', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 36, 'KEEUS-MALIBU-CAFE-CAFE-MELI-36', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 37, 'KEEUS-MALIBU-CAFE-CAFE-MELI-37', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 38, 'KEEUS-MALIBU-CAFE-CAFE-MELI-38', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 39, 'KEEUS-MALIBU-CAFE-CAFE-MELI-39', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 40, 'KEEUS-MALIBU-CAFE-CAFE-MELI-40', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 41, 'KEEUS-MALIBU-CAFE-CAFE-MELI-41', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 42, 'KEEUS-MALIBU-CAFE-CAFE-MELI-42', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (7, 'malibu-cafe-cafe-meli', 43, 'KEEUS-MALIBU-CAFE-CAFE-MELI-43', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (8, 'malibu-mel-cafe-meli', 'Keeus Malibu Mel Meli', 'flipflops', 'Keeus', 139.9, 34.98, 4, true, false, '["#D4A574","#FF5F1F"]'::jsonb, 'Tira mel com detalhe laranja. Chinelo de dedo com palmilha anatômica e solado antiderrapante. Se você quer um chinelo que dá pra achar num churrasco, é esse.', '/assets/real/produtos/malibu-mel-cafe-meli/2k-v2/1.png', '["/assets/real/produtos/malibu-mel-cafe-meli/2k-v2/1.png","/assets/real/produtos/malibu-mel-cafe-meli/2k-v2/2.png","/assets/real/produtos/malibu-mel-cafe-meli/2k-v2/3.png","/assets/real/produtos/malibu-mel-cafe-meli/2k-v2/4.png"]'::jsonb, 159.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 34, 'KEEUS-MALIBU-MEL-CAFE-MELI-34', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 35, 'KEEUS-MALIBU-MEL-CAFE-MELI-35', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 36, 'KEEUS-MALIBU-MEL-CAFE-MELI-36', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 37, 'KEEUS-MALIBU-MEL-CAFE-MELI-37', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 38, 'KEEUS-MALIBU-MEL-CAFE-MELI-38', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 39, 'KEEUS-MALIBU-MEL-CAFE-MELI-39', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 40, 'KEEUS-MALIBU-MEL-CAFE-MELI-40', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 41, 'KEEUS-MALIBU-MEL-CAFE-MELI-41', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 42, 'KEEUS-MALIBU-MEL-CAFE-MELI-42', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (8, 'malibu-mel-cafe-meli', 43, 'KEEUS-MALIBU-MEL-CAFE-MELI-43', 1, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (9, 'toledo-cafe-cafe', 'Keeus Toledo Café', 'slides', 'Keeus', 169.9, 42.48, 4, true, false, '["#8B7355","#1A1A1A"]'::jsonb, 'Slide de faixa larga texturizada na cor café. Palmilha de EVA de dupla densidade, solado mais robusto. Pra quem usa o dia inteiro e quer um chinelo que aguenta.', '/assets/real/produtos/toledo-cafe-cafe/2k-v2/1.png', '["/assets/real/produtos/toledo-cafe-cafe/2k-v2/1.png","/assets/real/produtos/toledo-cafe-cafe/2k-v2/2.png","/assets/real/produtos/toledo-cafe-cafe/2k-v2/3.png","/assets/real/produtos/toledo-cafe-cafe/2k-v2/4.png"]'::jsonb, 199.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 36, 'KEEUS-TOLEDO-CAFE-CAFE-36', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 37, 'KEEUS-TOLEDO-CAFE-CAFE-37', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 38, 'KEEUS-TOLEDO-CAFE-CAFE-38', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 39, 'KEEUS-TOLEDO-CAFE-CAFE-39', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 40, 'KEEUS-TOLEDO-CAFE-CAFE-40', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 41, 'KEEUS-TOLEDO-CAFE-CAFE-41', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 42, 'KEEUS-TOLEDO-CAFE-CAFE-42', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 43, 'KEEUS-TOLEDO-CAFE-CAFE-43', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (9, 'toledo-cafe-cafe', 44, 'KEEUS-TOLEDO-CAFE-CAFE-44', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (10, 'toledo-preto-laranja', 'Keeus Toledo Preto Laranja', 'slides', 'Keeus', 179.9, 44.98, 4, true, true, '["#1A1A1A","#FF5F1F"]'::jsonb, 'Slide preto com a cor laranja da casa. Faixa larga de TPU, palmilha anatômica, solado com boa aderência. É o modelo que mais chama atenção da coleção.', '/assets/real/produtos/toledo-preto-laranja/2k-v2/1.png', '["/assets/real/produtos/toledo-preto-laranja/2k-v2/1.png","/assets/real/produtos/toledo-preto-laranja/2k-v2/2.png","/assets/real/produtos/toledo-preto-laranja/2k-v2/3.png","/assets/real/produtos/toledo-preto-laranja/2k-v2/4.png"]'::jsonb, 219.9)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 37, 'KEEUS-TOLEDO-PRETO-LARANJA-37', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 38, 'KEEUS-TOLEDO-PRETO-LARANJA-38', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 39, 'KEEUS-TOLEDO-PRETO-LARANJA-39', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 40, 'KEEUS-TOLEDO-PRETO-LARANJA-40', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 41, 'KEEUS-TOLEDO-PRETO-LARANJA-41', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 42, 'KEEUS-TOLEDO-PRETO-LARANJA-42', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 43, 'KEEUS-TOLEDO-PRETO-LARANJA-43', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (10, 'toledo-preto-laranja', 44, 'KEEUS-TOLEDO-PRETO-LARANJA-44', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (11, 'toledo-preto-preto', 'Keeus Toledo Preto', 'slides', 'Keeus', 159.9, 39.98, 4, false, false, '["#1A1A1A"]'::jsonb, 'O Toledo na versão toda preta. Faixa larga de TPU, palmilha anatômica, solado antiderrapante. Sem estampa, sem excesso — só o chinelo.', '/assets/real/produtos/toledo-preto-preto/2k-v2/1.png', '["/assets/real/produtos/toledo-preto-preto/2k-v2/1.png","/assets/real/produtos/toledo-preto-preto/2k-v2/2.png","/assets/real/produtos/toledo-preto-preto/2k-v2/3.png","/assets/real/produtos/toledo-preto-preto/2k-v2/4.png"]'::jsonb, null)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 36, 'KEEUS-TOLEDO-PRETO-PRETO-36', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 37, 'KEEUS-TOLEDO-PRETO-PRETO-37', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 38, 'KEEUS-TOLEDO-PRETO-PRETO-38', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 39, 'KEEUS-TOLEDO-PRETO-PRETO-39', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 40, 'KEEUS-TOLEDO-PRETO-PRETO-40', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 41, 'KEEUS-TOLEDO-PRETO-PRETO-41', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 42, 'KEEUS-TOLEDO-PRETO-PRETO-42', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 43, 'KEEUS-TOLEDO-PRETO-PRETO-43', 4, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 44, 'KEEUS-TOLEDO-PRETO-PRETO-44', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (11, 'toledo-preto-preto', 45, 'KEEUS-TOLEDO-PRETO-PRETO-45', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (12, 'kit-viagem', 'Kit Viagem Keeus', 'kits', 'Keeus', 269.9, 67.48, 4, true, false, '["#1A1A1A","#FF5F1F","#D4A574"]'::jsonb, 'Dois pares pra mala: o Toledo Preto Laranja (slide) e o Malibu Mel Café (chinelo de dedo). Um pra rua e hotel, outro pra praia e piscina. Mesmo tamanho nos dois — escolha o número e pronto.', '/assets/real/produtos/toledo-preto-laranja/2k-v2/1.png', '["/assets/real/produtos/toledo-preto-laranja/2k-v2/1.png","/assets/real/produtos/malibu-mel-cafe/2k-v2/1.png","/assets/real/produtos/toledo-preto-laranja/2k-v2/2.png","/assets/real/produtos/malibu-mel-cafe/2k-v2/2.png"]'::jsonb, 309.8)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 37, 'KEEUS-KIT-VIAGEM-37', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 38, 'KEEUS-KIT-VIAGEM-38', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 39, 'KEEUS-KIT-VIAGEM-39', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 40, 'KEEUS-KIT-VIAGEM-40', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 41, 'KEEUS-KIT-VIAGEM-41', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 42, 'KEEUS-KIT-VIAGEM-42', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (12, 'kit-viagem', 43, 'KEEUS-KIT-VIAGEM-43', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (13, 'kit-presente', 'Kit Presente Keeus', 'kits', 'Keeus', 229.9, 57.48, 4, true, false, '["#1A1A1A"]'::jsonb, 'O clássico preto em dobro: Bahamas Preto (slide) + Malibu Preto (chinelo de dedo). Presente simples e bem resolvido — tamanho pra escolher e preço de kit.', '/assets/real/produtos/bahamas-preto-preto/2k-v2/1.png', '["/assets/real/produtos/bahamas-preto-preto/2k-v2/1.png","/assets/real/produtos/malibu-preto-preto/2k-v2/1.png","/assets/real/produtos/bahamas-preto-preto/2k-v2/2.png","/assets/real/produtos/malibu-preto-preto/2k-v2/2.png"]'::jsonb, 259.8)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;

insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 35, 'KEEUS-KIT-PRESENTE-35', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 36, 'KEEUS-KIT-PRESENTE-36', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 37, 'KEEUS-KIT-PRESENTE-37', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 38, 'KEEUS-KIT-PRESENTE-38', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 39, 'KEEUS-KIT-PRESENTE-39', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 40, 'KEEUS-KIT-PRESENTE-40', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 41, 'KEEUS-KIT-PRESENTE-41', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 42, 'KEEUS-KIT-PRESENTE-42', 3, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 43, 'KEEUS-KIT-PRESENTE-43', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar
insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (13, 'kit-presente', 44, 'KEEUS-KIT-PRESENTE-44', 2, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar

commit;

-- ════════ 003_atomic_stock_leads.sql ════════
-- Keeus — operações atômicas de estoque, transição de status idempotente e leads.
-- Seguro para re-executar (create or replace / if not exists).

-- Reserva: só incrementa se houver disponível (stock - reserved >= qty). Atômico por linha.
create or replace function keeus_reserve_stock(p_slug text, p_size integer, p_qty integer)
returns boolean
language plpgsql
as $$
declare
  affected integer;
begin
  if p_qty <= 0 then
    return false;
  end if;
  update product_variants
     set reserved = reserved + p_qty
   where slug = p_slug
     and size = p_size
     and stock - reserved >= p_qty;
  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

-- Libera reserva (pedido cancelado/expirado).
create or replace function keeus_release_stock(p_slug text, p_size integer, p_qty integer)
returns void
language sql
as $$
  update product_variants
     set reserved = greatest(0, reserved - p_qty)
   where slug = p_slug and size = p_size;
$$;

-- Venda confirmada: baixa estoque e reserva juntos.
create or replace function keeus_confirm_sale(p_slug text, p_size integer, p_qty integer)
returns void
language sql
as $$
  update product_variants
     set stock = greatest(0, stock - p_qty),
         reserved = greatest(0, reserved - p_qty)
   where slug = p_slug and size = p_size;
$$;

-- Transição de status condicional: só um webhook "ganha" (evita baixar estoque duas vezes).
create or replace function keeus_transition_order(p_id uuid, p_from text, p_to text)
returns boolean
language plpgsql
as $$
declare
  affected integer;
begin
  update orders
     set status = p_to,
         updated_at = now(),
         paid_at = case when p_to = 'paid' then coalesce(paid_at, now()) else paid_at end
   where id = p_id and status = p_from;
  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

-- updated_at automático
create or replace function keeus_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_touch_updated_at on orders;
create trigger orders_touch_updated_at
  before update on orders
  for each row execute function keeus_touch_updated_at();

-- Leads (newsletter + formulário de contato)
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'newsletter' check (kind in ('newsletter', 'contato')),
  name text,
  email text not null,
  subject text,
  message text,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_idx on leads (created_at desc);
create unique index if not exists leads_newsletter_email_uidx on leads (lower(email)) where kind = 'newsletter';

alter table leads enable row level security;

-- Funções só podem ser chamadas pelo service role (API server-side).
-- Bloco condicional: funciona no Supabase e em Postgres puro (sem os papéis anon/authenticated).
do $$
declare
  fn text;
begin
  foreach fn in array array[
    'keeus_reserve_stock(text, integer, integer)',
    'keeus_release_stock(text, integer, integer)',
    'keeus_confirm_sale(text, integer, integer)',
    'keeus_transition_order(uuid, text, text)'
  ] loop
    execute format('revoke all on function %s from public', fn);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon', fn);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on function %s from authenticated', fn);
    end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('grant execute on function %s to service_role', fn);
    end if;
  end loop;
end
$$;
