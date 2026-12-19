-- Level Up: database setup for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Safe to run once on a new project.

-- ---------- tables ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  name        text not null check (char_length(name) between 1 and 24),
  color       text not null default 'gold',
  is_admin    boolean not null default false,
  title       text check (title is null or char_length(title) <= 30),  -- a custom title an admin gives
  created_at  timestamptz not null default now()
);

-- Emails that become admin automatically when they sign up. Nobody can read this table from the app.
create table if not exists public.admin_emails (email text primary key);
alter table public.admin_emails enable row level security;

-- One row (id = 1) holds the whole game: levels, tasks, fine rate, links.
create table if not exists public.settings (
  id          int primary key default 1 check (id = 1),
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- One row per finished task per player per day.
create table if not exists public.checks (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  day      date not null,
  task_id  text not null check (char_length(task_id) <= 40),
  done_at  timestamptz not null default now(),
  primary key (user_id, day, task_id)
);
create index if not exists checks_day_idx on public.checks (day);
create index if not exists checks_done_idx on public.checks (done_at desc);

-- bKash payments that players report; an admin confirms them.
create table if not exists public.payments (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  amount      numeric(10,2) not null check (amount > 0 and amount < 1000000),
  trx         text not null check (char_length(trx) between 3 and 40),
  confirmed   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- One small row per player: {"2026-12-19": 10, ...} = tasks done per day (keeps downloads tiny).
create or replace view public.user_days with (security_invoker = on) as
  select user_id, jsonb_object_agg(day::text, n) as days
  from (select user_id, day, count(*)::int as n from public.checks group by user_id, day) s
  group by user_id;

-- ---------- helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.dhaka_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Dhaka')::date
$$;

-- The server stamps the time a task was ticked, so nobody can fake it.
create or replace function public.stamp_check() returns trigger
language plpgsql set search_path = '' as $$
begin new.done_at := now(); return new; end $$;
drop trigger if exists stamp_check on public.checks;
create trigger stamp_check before insert on public.checks
  for each row execute function public.stamp_check();

-- A new player is an admin only if their sign-up email is in admin_emails.
create or replace function public.set_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.is_admin := exists (select 1 from public.admin_emails a join auth.users u on lower(u.email) = lower(a.email) where u.id = new.id);
  new.title := null;
  new.created_at := now();  -- the join date cannot be faked
  return new;
end $$;
drop trigger if exists set_admin on public.profiles;
create trigger set_admin before insert on public.profiles
  for each row execute function public.set_admin();

-- Only an admin can change admin rights or titles (the SQL editor, with no user, can too).
create or replace function public.guard_admin() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.is_admin is distinct from old.is_admin or new.title is distinct from old.title)
     and auth.uid() is not null and not public.is_admin() then
    raise exception 'only an admin can change admin rights or titles';
  end if;
  new.created_at := old.created_at;  -- the join date never changes
  return new;
end $$;
drop trigger if exists guard_admin on public.profiles;
create trigger guard_admin before update on public.profiles
  for each row execute function public.guard_admin();

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.checks   enable row level security;
alter table public.payments enable row level security;

-- Everyone (even logged out) can read everything: the game is public.
drop policy if exists "public read" on public.profiles;
create policy "public read" on public.profiles for select to anon, authenticated using (true);
drop policy if exists "public read" on public.settings;
create policy "public read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "public read" on public.checks;
create policy "public read" on public.checks for select to anon, authenticated using (true);
drop policy if exists "public read" on public.payments;
create policy "public read" on public.payments for select to anon, authenticated using (true);

-- Profiles: create your own; change your own (admins can change anyone's).
drop policy if exists "insert own" on public.profiles;
create policy "insert own" on public.profiles for insert to authenticated
  with check (id = auth.uid());
drop policy if exists "update own or admin" on public.profiles;
create policy "update own or admin" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Settings: only admins write.
drop policy if exists "admin write" on public.settings;
create policy "admin write" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Checks: tick or untick only your own, only for today or yesterday (Dhaka time).
drop policy if exists "tick own" on public.checks;
create policy "tick own" on public.checks for insert to authenticated
  with check (user_id = auth.uid() and day between public.dhaka_today() - 1 and public.dhaka_today());
drop policy if exists "untick own" on public.checks;
create policy "untick own" on public.checks for delete to authenticated
  using (user_id = auth.uid() and day >= public.dhaka_today() - 1);

-- Payments: report your own; admins confirm or remove; you can remove your own unconfirmed one.
drop policy if exists "report own" on public.payments;
create policy "report own" on public.payments for insert to authenticated
  with check (user_id = auth.uid() and confirmed = false);
drop policy if exists "admin confirm" on public.payments;
create policy "admin confirm" on public.payments for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "remove" on public.payments;
create policy "remove" on public.payments for delete to authenticated
  using (public.is_admin() or (user_id = auth.uid() and confirmed = false));

-- ---------- grants (needed for the Data API on new Supabase projects) ----------
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.settings, public.checks, public.payments, public.user_days to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.settings to authenticated;
grant insert, delete on public.checks to authenticated;
grant insert, update, delete on public.payments to authenticated;
grant execute on function public.is_admin(), public.dhaka_today() to anon, authenticated;
-- The admin email list and trigger helpers are never reachable from the app.
revoke all on public.admin_emails from anon, authenticated;
revoke execute on function public.set_admin(), public.guard_admin(), public.stamp_check() from public, anon, authenticated;

-- ---------- live updates ----------
alter publication supabase_realtime add table public.profiles, public.settings, public.checks, public.payments;
