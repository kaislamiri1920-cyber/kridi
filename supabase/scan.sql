-- =====================================================================
--  Kridi — usage counter for the carnet scanner (AI)
--  Run once in Supabase → SQL Editor. Only the server function uses it.
-- =====================================================================
create table if not exists public.scan_usage (
  shop_id uuid not null references public.shops(id) on delete cascade,
  day     date not null,
  pages   int  not null default 0,
  primary key (shop_id, day)
);
alter table public.scan_usage enable row level security;
revoke all on public.scan_usage from anon, authenticated;

-- Atomically check and count one page. Returns false when over the limit.
create or replace function public.use_scan_quota(p_shop uuid, p_is_pro boolean, p_free_total int, p_pro_daily int)
returns boolean language plpgsql security definer set search_path = public as $$
declare used int;
begin
  perform pg_advisory_xact_lock(hashtext(p_shop::text));
  if p_is_pro then
    select coalesce(sum(pages), 0) into used from scan_usage where shop_id = p_shop and day = current_date;
    if used >= p_pro_daily then return false; end if;
  else
    select coalesce(sum(pages), 0) into used from scan_usage where shop_id = p_shop;
    if used >= p_free_total then return false; end if;
  end if;
  insert into scan_usage (shop_id, day, pages) values (p_shop, current_date, 1)
  on conflict (shop_id, day) do update set pages = scan_usage.pages + 1;
  return true;
end $$;

create or replace function public.refund_scan_quota(p_shop uuid)
returns void language sql security definer set search_path = public as $$
  update scan_usage set pages = greatest(pages - 1, 0) where shop_id = p_shop and day = current_date;
$$;

-- The server function reads the caller's shop.
grant usage on schema public to service_role;
grant select on public.shops to service_role;

-- Only the server (service role) may call these.
revoke execute on function public.use_scan_quota(uuid, boolean, int, int), public.refund_scan_quota(uuid) from public, anon, authenticated;
grant execute on function public.use_scan_quota(uuid, boolean, int, int), public.refund_scan_quota(uuid) to service_role;
