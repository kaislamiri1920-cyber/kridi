-- =====================================================================
--  Kridi — payment settings (where shops send their Pro payment)
--  Run once in Supabase → SQL Editor, AFTER admin.sql.
--  Readable only by signed-in users; editable only by admins.
-- =====================================================================

create table if not exists public.settings (
  key        text primary key check (key in ('pay_name', 'pay_rib', 'pay_d17', 'pay_note')),
  value      text not null default '' check (length(value) <= 300),
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select to authenticated using (true);

revoke all on public.settings from anon, authenticated;
grant select on public.settings to authenticated;

create or replace function public.admin_set_setting(p_key text, p_value text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  insert into settings (key, value, updated_at) values (p_key, trim(coalesce(p_value, '')), now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end $$;

revoke execute on function public.admin_set_setting(text, text) from public, anon;
grant execute on function public.admin_set_setting(text, text) to authenticated;

-- Fill the values from the admin page (Paramètres tab) — never commit your RIB to the repository.
