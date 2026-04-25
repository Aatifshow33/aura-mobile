-- ============================================================
-- AURA — Supabase schema
-- Run this in the Supabase SQL editor to set up the database.
-- ============================================================

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  name       text    not null default '',
  ring_model text    not null default 'AURA Arctic',
  ring_number text   not null default '',
  tier       text    not null default 'Arctic',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Journal entries
create table if not exists public.journal_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  state_id    text not null,
  state_name  text not null,
  state_word  text not null,
  state_color text not null,
  text        text not null,
  tags        text[] not null default '{}',
  time        text not null,
  created_at  timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

create policy "Users manage own journal entries"
  on public.journal_entries for all using (auth.uid() = user_id);

create index if not exists journal_entries_user_created
  on public.journal_entries (user_id, created_at desc);


-- Settings
create table if not exists public.settings (
  user_id              uuid primary key references auth.users on delete cascade,
  led_intensity        text    not null default 'High',
  notifications_enabled boolean not null default true,
  privacy_mode         boolean not null default false,
  active_swatch_idx    integer not null default 0,
  updated_at           timestamptz not null default now()
);

alter table public.settings enable row level security;

create policy "Users manage own settings"
  on public.settings for all using (auth.uid() = user_id);

-- Auto-create default settings on signup
create or replace function public.handle_new_user_settings()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.settings (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_settings on auth.users;
create trigger on_auth_user_created_settings
  after insert on auth.users
  for each row execute procedure public.handle_new_user_settings();
