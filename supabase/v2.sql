-- =====================================================================
--  Kridi — update for credit limits and account deletion
--  Run once in Supabase → SQL Editor, AFTER schema.sql, admin.sql, settings.sql.
-- =====================================================================

-- Optional credit limit per customer (null = no limit)
alter table public.customers
  add column if not exists credit_limit numeric(12,3) check (credit_limit is null or credit_limit >= 0);

-- Shop owners can delete their own account and all its data (required by Google Play).
-- Deleting the auth user cascades to the shop, its customers, transactions and payments.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NOT_SIGNED_IN' using errcode = '42501'; end if;
  if exists (select 1 from public.admins where user_id = uid) then
    raise exception 'ADMIN_CANNOT_SELF_DELETE';
  end if;
  delete from auth.users where id = uid;
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
