create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'member' check (role in ('admin', 'manager', 'member', 'viewer')),
  is_active boolean not null default true,
  deactivated_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table if exists public.users add column if not exists role text;
alter table if exists public.users add column if not exists is_active boolean;
alter table if exists public.users add column if not exists deactivated_at timestamptz;
alter table if exists public.users add column if not exists updated_at timestamptz;

update public.users
set role = coalesce(role, 'member'),
    is_active = coalesce(is_active, true),
    updated_at = coalesce(updated_at, created_at, timezone('utc', now()))
where role is null
   or is_active is null
   or updated_at is null;

alter table if exists public.users alter column role set default 'member';
alter table if exists public.users alter column is_active set default true;
alter table if exists public.users alter column updated_at set default timezone('utc', now());
alter table if exists public.users alter column role set not null;
alter table if exists public.users alter column is_active set not null;
alter table if exists public.users alter column updated_at set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'users_role_check'
  ) then
    alter table public.users
      add constraint users_role_check
      check (role in ('admin', 'manager', 'member', 'viewer'));
  end if;
end
$$;

create table if not exists public.dropdown_options (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('severity', 'status', 'module')),
  value text not null,
  label text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (category, value)
);

create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  severity text not null,
  status text not null,
  module text not null default 'General',
  description text not null,
  expected_completion date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  created_by uuid not null references public.users(id) on delete cascade
);

alter table if exists public.issues add column if not exists module text;

alter table if exists public.issues drop constraint if exists issues_severity_check;
alter table if exists public.issues drop constraint if exists issues_status_check;

update public.issues
set module = coalesce(module, 'General')
where module is null;

alter table if exists public.issues alter column module set default 'General';
alter table if exists public.issues alter column module set not null;

create table if not exists public.remarks (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    updated_at = timezone('utc', now());

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_issues_updated_at on public.issues;
create trigger set_issues_updated_at
before update on public.issues
for each row execute procedure public.set_updated_at();

drop trigger if exists set_dropdown_options_updated_at on public.dropdown_options;
create trigger set_dropdown_options_updated_at
before update on public.dropdown_options
for each row execute procedure public.set_updated_at();

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute procedure public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.users
    where id = auth.uid()
      and role = 'admin'
      and is_active = true
  );
$$;

alter table public.users enable row level security;
alter table public.dropdown_options enable row level security;
alter table public.issues enable row level security;
alter table public.remarks enable row level security;

insert into public.dropdown_options (category, value, label, sort_order)
values
  ('severity', 'Low', 'Low', 10),
  ('severity', 'Medium', 'Medium', 20),
  ('severity', 'High', 'High', 30),
  ('status', 'Backlog', 'Backlog', 10),
  ('status', 'In Progress', 'In Progress', 20),
  ('status', 'Review', 'Review', 30),
  ('status', 'Done', 'Done', 40),
  ('module', 'General', 'General', 10),
  ('module', 'API', 'API', 20),
  ('module', 'UI', 'UI', 30),
  ('module', 'Database', 'Database', 40)
on conflict (category, value) do update
set
  label = excluded.label,
  sort_order = excluded.sort_order;

drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
on public.users
for select
using (auth.uid() = id);

drop policy if exists "Admins can view all profiles" on public.users;
create policy "Admins can view all profiles"
on public.users
for select
using (public.is_admin());

drop policy if exists "Admins can update all profiles" on public.users;
create policy "Admins can update all profiles"
on public.users
for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Everyone can view active dropdown options" on public.dropdown_options;
create policy "Everyone can view active dropdown options"
on public.dropdown_options
for select
using (is_active = true or public.is_admin());

drop policy if exists "Admins manage dropdown options" on public.dropdown_options;
create policy "Admins manage dropdown options"
on public.dropdown_options
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users manage own issues" on public.issues;
create policy "Users manage own issues"
on public.issues
for all
using (auth.uid() = created_by)
with check (auth.uid() = created_by);

drop policy if exists "Admins manage all issues" on public.issues;
create policy "Admins manage all issues"
on public.issues
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users manage own remarks" on public.remarks;
create policy "Users manage own remarks"
on public.remarks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Admins manage all remarks" on public.remarks;
create policy "Admins manage all remarks"
on public.remarks
for all
using (public.is_admin())
with check (public.is_admin());
