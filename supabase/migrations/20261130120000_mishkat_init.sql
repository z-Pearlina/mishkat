-- Mishkat backend: anonymous questions, session requests, an admin allowlist
-- and rate limits for the assistant.
--
-- Privacy model: visitors never read or write tables directly. They can only
-- call three narrow functions (submit_question, submit_booking, get_ticket),
-- and a ticket code is the only key to a submission. Admins (emails listed in
-- public.admins) can read and update submissions through row-level security.

create extension if not exists pgcrypto with schema extensions;

-- Ticket codes look like MSH-7K2P-QX4M (no 0/O/1/I, to avoid misreading).
create or replace function public.gen_ticket_code()
returns text
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := extensions.gen_random_bytes(8);
  result text := 'MSH-';
  i int;
begin
  for i in 0..7 loop
    result := result || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
    if i = 3 then
      result := result || '-';
    end if;
  end loop;
  return result;
end;
$$;

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default public.gen_ticket_code(),
  body text not null check (char_length(body) between 10 and 2000),
  topic text not null default 'other' check (topic in ('reason', 'science', 'values', 'pain', 'other')),
  status text not null default 'new' check (status in ('new', 'answered', 'closed')),
  answer text check (answer is null or char_length(answer) <= 8000),
  answered_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default public.gen_ticket_code(),
  mentor_kind text not null check (mentor_kind in ('scholar', 'science', 'counselor')),
  mentor_gender text not null default 'any' check (mentor_gender in ('any', 'female', 'male')),
  language text not null default 'ar' check (language in ('ar', 'fr', 'en')),
  times text check (times is null or char_length(times) <= 200),
  topic text check (topic is null or char_length(topic) <= 1000),
  contact text check (contact is null or char_length(contact) <= 200),
  status text not null default 'new' check (status in ('new', 'scheduled', 'closed')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  email text primary key
);

-- Hourly counters per hashed visitor key; no IP addresses are stored.
create table if not exists public.assistant_usage (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

create index if not exists questions_created_at_idx on public.questions (created_at desc);
create index if not exists booking_requests_created_at_idx on public.booking_requests (created_at desc);

alter table public.questions enable row level security;
alter table public.booking_requests enable row level security;
alter table public.admins enable row level security;
alter table public.assistant_usage enable row level security;

-- Nobody gets direct table access by default...
revoke all on public.questions, public.booking_requests, public.admins, public.assistant_usage from anon, authenticated;
-- ...except signed-in users, and policies below limit that to admins.
grant select, update on public.questions, public.booking_requests to authenticated;

create or replace function public.is_admin()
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

create or replace function public.am_i_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select public.is_admin();
$$;

drop policy if exists "admins read questions" on public.questions;
create policy "admins read questions" on public.questions
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update questions" on public.questions;
create policy "admins update questions" on public.questions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins read bookings" on public.booking_requests;
create policy "admins read bookings" on public.booking_requests
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update bookings" on public.booking_requests;
create policy "admins update bookings" on public.booking_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Visitor functions ---------------------------------------------------------

create or replace function public.submit_question(p_body text, p_topic text default 'other')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_body text := btrim(coalesce(p_body, ''));
  v_topic text := coalesce(p_topic, 'other');
  v_code text;
begin
  if char_length(v_body) < 10 or char_length(v_body) > 2000 then
    raise exception 'invalid_body';
  end if;
  if v_topic not in ('reason', 'science', 'values', 'pain', 'other') then
    v_topic := 'other';
  end if;
  if (select count(*) from public.questions where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'busy';
  end if;
  insert into public.questions (body, topic) values (v_body, v_topic) returning code into v_code;
  return v_code;
end;
$$;

create or replace function public.submit_booking(
  p_kind text,
  p_gender text default 'any',
  p_language text default 'ar',
  p_times text default null,
  p_topic text default null,
  p_contact text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  if p_kind not in ('scholar', 'science', 'counselor') then
    raise exception 'invalid_kind';
  end if;
  if (select count(*) from public.booking_requests where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'busy';
  end if;
  insert into public.booking_requests (mentor_kind, mentor_gender, language, times, topic, contact)
  values (
    p_kind,
    case when p_gender in ('any', 'female', 'male') then p_gender else 'any' end,
    case when p_language in ('ar', 'fr', 'en') then p_language else 'ar' end,
    nullif(left(btrim(coalesce(p_times, '')), 200), ''),
    nullif(left(btrim(coalesce(p_topic, '')), 1000), ''),
    nullif(left(btrim(coalesce(p_contact, '')), 200), '')
  )
  returning code into v_code;
  return v_code;
end;
$$;

create or replace function public.get_ticket(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := upper(btrim(coalesce(p_code, '')));
  v jsonb;
begin
  if v_code !~ '^MSH-[A-Z0-9]{4}-[A-Z0-9]{4}$' then
    return null;
  end if;
  select jsonb_build_object(
    'kind', 'question', 'status', status, 'created_at', created_at,
    'body', body, 'answer', answer, 'answered_at', answered_at
  ) into v from public.questions where code = v_code;
  if v is not null then
    return v;
  end if;
  select jsonb_build_object(
    'kind', 'booking', 'status', status, 'created_at', created_at,
    'mentor_kind', mentor_kind, 'admin_note', admin_note
  ) into v from public.booking_requests where code = v_code;
  return v;
end;
$$;

-- Assistant rate limiting (called only by the server function) -------------

create or replace function public.assistant_hit(p_key text, p_hourly_limit int default 20, p_daily_cap int default 200)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window timestamptz := date_trunc('hour', now());
  v_hits int;
  v_day int;
begin
  -- Global daily cap first. Requests beyond a visitor's hourly limit don't count
  -- toward it, so one noisy visitor can't use up everyone else's allowance.
  select coalesce(sum(least(hits, p_hourly_limit)), 0) into v_day
  from public.assistant_usage
  where window_start > now() - interval '24 hours';
  if v_day >= p_daily_cap then
    return false;
  end if;

  insert into public.assistant_usage as u (key, window_start, hits)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = u.hits + 1
    where u.hits <= p_hourly_limit
  returning hits into v_hits;

  delete from public.assistant_usage where window_start < now() - interval '2 days';

  return v_hits is not null and v_hits <= p_hourly_limit;
end;
$$;

-- Function permissions ------------------------------------------------------

revoke all on function public.gen_ticket_code() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.am_i_admin() from public, anon;
revoke all on function public.submit_question(text, text) from public;
revoke all on function public.submit_booking(text, text, text, text, text, text) from public;
revoke all on function public.get_ticket(text) from public;
revoke all on function public.assistant_hit(text, int, int) from public, anon, authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.am_i_admin() to authenticated;
grant execute on function public.submit_question(text, text) to anon, authenticated;
grant execute on function public.submit_booking(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.get_ticket(text) to anon, authenticated;
grant execute on function public.assistant_hit(text, int, int) to service_role;
