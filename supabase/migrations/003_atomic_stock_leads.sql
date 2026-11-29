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
