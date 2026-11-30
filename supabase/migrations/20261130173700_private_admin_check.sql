-- Keep the admin check out of the public API: row-level security policies now
-- use private.is_admin(), which the Data API does not expose.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

alter policy "admins read questions" on public.questions
  using (private.is_admin());
alter policy "admins update questions" on public.questions
  using (private.is_admin()) with check (private.is_admin());
alter policy "admins read bookings" on public.booking_requests
  using (private.is_admin());
alter policy "admins update bookings" on public.booking_requests
  using (private.is_admin()) with check (private.is_admin());

create or replace function public.am_i_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select private.is_admin();
$$;

drop function if exists public.is_admin();
