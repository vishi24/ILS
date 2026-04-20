# DevFlow

DevFlow is a professional-grade task and issue tracking application built with `Next.js 14`, `TypeScript`, `Tailwind CSS`, and `Supabase`. It is designed explicitly for zero-cost hosting on `Vercel Hobby` with persistent PostgreSQL storage on the `Supabase Free Tier`.

## Stack

- `Next.js 14+` with App Router
- `TypeScript`
- `Tailwind CSS`
- `shadcn/ui` style component structure
- `Supabase PostgreSQL` for persistence
- `Supabase Auth` for free email/password authentication
- `Lucide React` icons

## Features

- Full CRUD issue tracking
- Issue fields: title, severity, status, markdown description
- Timestamped developer remarks / work logs
- Metadata tracking: created at, last updated, expected completion
- Module field for classifying issues by application area
- Filter issues by severity, status, and search text
- Admin panel for user creation, role assignment, deactivation/reactivation, and password resets
- Admin-managed master data for issue severity, status, and module dropdowns
- Server-side rendering with secure Supabase session handling
- Clean, modular project layout for GitHub and Vercel

## Project Structure

```text
app/
  actions/
  auth/
  issues/
components/
  auth/
  issues/
  ui/
hooks/
lib/
  supabase/
supabase/
  schema.sql
```

## Local Setup

### 1. Create a free Supabase project

1. Go to [https://supabase.com/](https://supabase.com/).
2. Create a new project on the free tier.
3. Open the project dashboard.
4. Copy the following values from `Project Settings -> API`:
   - `Project URL`
   - `anon public key`

### 2. Configure authentication

1. In Supabase, open `Authentication -> Providers`.
2. Enable `Email`.
3. Keep email/password auth enabled.
4. For development, disable email confirmation if you want the fastest local setup:
   - `Authentication -> Providers -> Email -> Confirm email`
5. For Vercel deployment, add your production site URL in:
   - `Authentication -> URL Configuration -> Site URL`

### 3. Run the database schema

Open `SQL Editor` in Supabase and run the contents of [supabase/schema.sql](/C:/Work/Codex/supabase/schema.sql).

This creates:

- `public.users`
- `public.dropdown_options`
- `public.issues`
- `public.remarks`
- user bootstrap trigger from `auth.users`
- `updated_at` trigger
- row level security policies

### 4. Configure environment variables

Create `.env.local` from `.env.example` and set:

```bash
NEXT_PUBLIC_APP_NAME=DevFlow
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

`SUPABASE_SECRET_KEY` is required for the admin panel and must only be used server-side. Never expose it to the browser.

### 5. Install dependencies and run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Database Schema

Use this SQL in the Supabase SQL editor:

```sql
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

create table if not exists public.remarks (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default timezone('utc', now())
);
```

Full production-ready SQL, including triggers and RLS policies, is in [supabase/schema.sql](/C:/Work/Codex/supabase/schema.sql).

## Admin Setup

### Bootstrap the first admin

After your first user signs up, promote that account in the Supabase SQL editor:

```sql
update public.users
set role = 'admin'
where email = 'your-admin-email@example.com';
```

Sign out and sign back in. The `Admin` navigation item will then appear in the app shell.

### What the admin panel supports

- create new users directly from the app
- assign roles: `admin`, `manager`, `member`, `viewer`
- deactivate and reactivate accounts
- reset other users' passwords
- configure issue dropdown values for severity, status, and module
- review user and issue summary metrics

## Usage Guide

### Create an issue

1. Sign up or sign in with email/password.
2. Click `New Issue`.
3. Fill in:
   - title
   - module
   - severity
   - workflow status
   - expected completion date
   - markdown description
4. Save the issue.

### Update an issue

1. Open an issue from the dashboard.
2. Click `Edit`.
3. Change status, severity, description, or expected completion.
4. Save changes.

### Add developer logs / remarks

1. Open an issue detail page.
2. Use the `Add Remark` form.
3. Enter implementation notes, debugging history, deployment notes, QA findings, or handoff context.
4. Submit to store a timestamped remark in PostgreSQL.

### Use the admin panel

1. Sign in as an administrator.
2. Open `Admin` from the top navigation.
3. Create new users with a role and initial password.
4. Change a user's role when responsibilities change.
5. Deactivate accounts to block access without deleting data.
6. Reset passwords when credentials need to be rotated.

### Filter issues

Use the dashboard controls to:

- search by title or description
- filter by module
- filter by severity
- filter by status

## Deployment To Vercel

### 1. Push to GitHub

Initialize git and push the repo:

```bash
git init
git add .
git commit -m "Initial DevFlow build"
```

Create a repository on GitHub, then:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

### 2. Import into Vercel

1. Go to [https://vercel.com/](https://vercel.com/).
2. Sign in with GitHub.
3. Click `Add New -> Project`.
4. Select the DevFlow repository.
5. Keep the default Next.js framework settings.

### 3. Add environment variables in Vercel

Set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_NAME`
- `SUPABASE_SECRET_KEY`

### 4. Update Supabase auth URLs

In Supabase:

1. Open `Authentication -> URL Configuration`.
2. Set `Site URL` to your Vercel production URL.
3. If needed, add preview URLs to redirect allow-list.

### 5. Deploy

Trigger the first deployment from Vercel. The Hobby tier is sufficient for personal and small-team usage.

## Why This Stays 100% Free

- `Vercel Hobby` is free for personal and non-commercial projects.
- `Supabase Free Tier` includes PostgreSQL and Auth, which is sufficient for a text-first issue tracker.
- `Lucide React`, `Tailwind CSS`, and the shadcn/ui component approach are open source.
- No paid APIs, no pay-as-you-go AI features, and no paid email or mapping services are included.
- The admin panel uses Supabase Auth Admin APIs, which are part of Supabase and do not require any separate paid integration.

## Notes

- This app intentionally avoids any paid API integration.
- All issue and remark data is persisted in Supabase, not local storage.
- The admin panel requires a server-only `SUPABASE_SECRET_KEY`.
- The current implementation is suitable for a small internal team with administrator-managed access.
- If you want multi-project tenancy later, extend the schema with `projects`, `memberships`, and project-scoped RLS policies.
