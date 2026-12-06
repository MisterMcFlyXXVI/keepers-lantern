-- Device Sync for Keeper's Lantern: one row per Sync Code.
-- Run this once in your Supabase project (Dashboard → SQL Editor → New query → paste → Run).

create table if not exists public.atlas_vaults (
  sync_code  text primary key check (sync_code ~ '^[A-Z0-9][A-Z0-9-]{3,39}$'),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.atlas_vaults enable row level security;

-- The app sends its Sync Code in an `x-sync-code` header. These policies let a
-- request read or write only the row with that code, so nobody can list the
-- table or read a vault without knowing its code.
drop policy if exists "vault: read own code" on public.atlas_vaults;
create policy "vault: read own code" on public.atlas_vaults
  for select to anon
  using (sync_code = coalesce(current_setting('request.headers', true)::json ->> 'x-sync-code', ''));

drop policy if exists "vault: create own code" on public.atlas_vaults;
create policy "vault: create own code" on public.atlas_vaults
  for insert to anon
  with check (sync_code = coalesce(current_setting('request.headers', true)::json ->> 'x-sync-code', ''));

drop policy if exists "vault: update own code" on public.atlas_vaults;
create policy "vault: update own code" on public.atlas_vaults
  for update to anon
  using (sync_code = coalesce(current_setting('request.headers', true)::json ->> 'x-sync-code', ''))
  with check (sync_code = coalesce(current_setting('request.headers', true)::json ->> 'x-sync-code', ''));

-- No delete policy: the app never deletes a vault.
grant select, insert, update on public.atlas_vaults to anon;
