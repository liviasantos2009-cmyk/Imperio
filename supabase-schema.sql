-- Execute in Supabase Dashboard > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  address text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "Customers read own profile" on public.profiles;
create policy "Customers read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Customers insert own profile" on public.profiles;
create policy "Customers insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Customers update own profile" on public.profiles;
create policy "Customers update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant select, insert, update on public.profiles to authenticated;

create table if not exists public.newsletter_subscribers (
  email text primary key check (email = lower(trim(email))),
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter" on public.newsletter_subscribers for insert to anon, authenticated with check (length(email) between 5 and 254);
grant insert on public.newsletter_subscribers to anon, authenticated;

create table if not exists public.site_feedback (
  id bigint generated always as identity primary key,
  rating smallint not null check (rating between 1 and 5),
  message text not null default '' check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);
alter table public.site_feedback enable row level security;
drop policy if exists "Anyone can send site feedback" on public.site_feedback;
create policy "Anyone can send site feedback" on public.site_feedback
  for insert to anon, authenticated
  with check (rating between 1 and 5 and char_length(message) <= 1000);
grant insert on public.site_feedback to anon, authenticated;

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.orders to authenticated;

create or replace function public.place_order(p_items jsonb)
returns table(order_id bigint, order_total numeric)
language plpgsql security definer set search_path = '' as $$
declare calculated_total numeric(10,2);
begin
  if auth.uid() is null then raise exception 'Faça login para finalizar o pedido.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Carrinho vazio.'; end if;
  if exists (select 1 from jsonb_to_recordset(p_items) as x(id text, qty integer)
    where x.id not in ('picanha','alcatra','contrafile','tabua','combo','festival') or x.qty is null or x.qty < 1 or x.qty > 50) then
    raise exception 'Itens ou quantidades inválidas.';
  end if;
  select sum(case x.id when 'picanha' then 54 when 'alcatra' then 45 when 'contrafile' then 50 when 'tabua' then 45 when 'combo' then 55 when 'festival' then 49.99 end * x.qty)::numeric(10,2)
    into calculated_total from jsonb_to_recordset(p_items) as x(id text, qty integer);
  return query insert into public.orders(user_id, items, total) values (auth.uid(), p_items, calculated_total) returning id, total;
end;
$$;
revoke all on function public.place_order(jsonb) from public, anon;
grant execute on function public.place_order(jsonb) to authenticated;
