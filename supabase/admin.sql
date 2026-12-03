-- =====================================================================
--  Kridi — admin (seller) tools
--  Run once in Supabase → SQL Editor, AFTER schema.sql.
--  Then make yourself admin (see the bottom of this file).
-- =====================================================================

-- Who is an admin. Only editable from the SQL editor (no API access at all).
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Record of every Pro activation (your sales ledger).
create table if not exists public.payments (
  id          bigint generated always as identity primary key,
  shop_id     uuid not null references public.shops(id) on delete cascade,
  months      int  not null check (months between 1 and 24),
  amount      numeric(10,3) not null default 0 check (amount >= 0),
  method      text not null default '' check (method in ('', 'd17', 'virement', 'flouci', 'cash', 'other', 'cancel')),
  note        text not null default '',
  plan_until  date not null,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists payments_shop_idx on public.payments(shop_id, created_at);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

-- ---------------------------------------------------------------------
-- All shops with their stats (admin only)
-- ---------------------------------------------------------------------
create or replace function public.admin_list_shops()
returns table (
  shop_id uuid, name text, phone text, email text, plan text, plan_until date,
  created_at timestamptz, last_sign_in timestamptz, customers bigint, tx_count bigint,
  last_tx timestamptz, paid_total numeric
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  return query
  select s.id, s.name, s.phone, u.email::text, s.plan, s.plan_until, s.created_at, u.last_sign_in_at,
         (select count(*) from customers c where c.shop_id = s.id and c.deleted_at is null),
         (select count(*) from transactions t where t.shop_id = s.id),
         (select max(t.created_at) from transactions t where t.shop_id = s.id),
         coalesce((select sum(p.amount) from payments p where p.shop_id = s.id), 0)
  from shops s join auth.users u on u.id = s.owner
  order by s.created_at desc;
end $$;

-- ---------------------------------------------------------------------
-- Add Pro months to a shop and log the payment (admin only)
-- Extends from the current end date if still active, otherwise from today.
-- ---------------------------------------------------------------------
create or replace function public.admin_add_pro(
  p_shop uuid, p_months int, p_amount numeric default 0, p_method text default '', p_note text default ''
) returns date
language plpgsql security definer set search_path = public as $$
declare v_until date; v_cur date;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  if p_months is null or p_months < 1 or p_months > 24 then raise exception 'BAD_MONTHS'; end if;
  select plan_until into v_cur from shops where id = p_shop for update;
  if not found then raise exception 'SHOP_NOT_FOUND'; end if;
  v_until := (greatest(coalesce(v_cur, current_date), current_date) + make_interval(months => p_months))::date;
  update shops set plan = 'pro', plan_until = v_until where id = p_shop;
  insert into payments (shop_id, months, amount, method, note, plan_until, created_by)
  values (p_shop, p_months, coalesce(p_amount, 0), coalesce(p_method, ''), left(coalesce(p_note, ''), 300), v_until, auth.uid());
  return v_until;
end $$;

-- ---------------------------------------------------------------------
-- Cancel Pro (admin only) — e.g. refund or mistake
-- ---------------------------------------------------------------------
create or replace function public.admin_cancel_pro(p_shop uuid, p_note text default '')
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  update shops set plan = 'free', plan_until = null where id = p_shop;
  if not found then raise exception 'SHOP_NOT_FOUND'; end if;
  insert into payments (shop_id, months, amount, method, note, plan_until, created_by)
  values (p_shop, 1, 0, 'cancel', left(coalesce(p_note, 'cancelled'), 300), current_date, auth.uid());
end $$;

-- ---------------------------------------------------------------------
-- Payment history (admin only)
-- ---------------------------------------------------------------------
create or replace function public.admin_list_payments(p_limit int default 200)
returns table (id bigint, shop_id uuid, shop_name text, months int, amount numeric, method text,
               note text, plan_until date, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  return query
  select p.id, p.shop_id, s.name, p.months, p.amount, p.method, p.note, p.plan_until, p.created_at
  from payments p join shops s on s.id = p.shop_id
  order by p.created_at desc limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end $$;

-- Only signed-in users may even call these; each one re-checks is_admin().
revoke execute on function public.is_admin(), public.admin_list_shops(),
  public.admin_add_pro(uuid, int, numeric, text, text), public.admin_cancel_pro(uuid, text),
  public.admin_list_payments(int) from public, anon;
grant execute on function public.is_admin(), public.admin_list_shops(),
  public.admin_add_pro(uuid, int, numeric, text, text), public.admin_cancel_pro(uuid, text),
  public.admin_list_payments(int) to authenticated;

-- =====================================================================
--  MAKE YOURSELF ADMIN — run by hand, once, after signing up in the app.
--  Use the email of YOUR account. Check the result shows exactly 1 row.
-- =====================================================================
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'YOUR-EMAIL@gmail.com'
--   returning user_id;
