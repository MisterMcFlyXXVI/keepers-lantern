-- Device Sync for Keeper's Lantern: one row per Sync Code.
-- Run this in your Supabase project (Dashboard → SQL Editor → New query → paste → Run).
-- It is safe to run again: every step checks what is already there, and no vault is lost.

create table if not exists public.atlas_vaults (
  sync_code  text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Sync Codes: LANTERN- plus 12 random characters in groups (LANTERN-7QK2-M9TX-4HWD) for
-- new devices; shorter codes made by earlier versions (LANTERN-84K2) still pass.
alter table public.atlas_vaults drop constraint if exists atlas_vaults_sync_code_check;
alter table public.atlas_vaults drop constraint if exists atlas_vaults_sync_code_format;
alter table public.atlas_vaults
  add constraint atlas_vaults_sync_code_format check (sync_code ~ '^[A-Z0-9][A-Z0-9-]{3,39}$');

-- Payload cap: a vault may hold at most 512 KB (the app checks the same limit before sending).
alter table public.atlas_vaults drop constraint if exists atlas_vaults_data_size;
alter table public.atlas_vaults
  add constraint atlas_vaults_data_size check (octet_length(data::text) <= 524288) not valid;

-- updated_at is stamped by the server on every write, never trusted from a device.
-- The app writes only while updated_at still matches what it read, so two devices
-- saving at once cannot overwrite each other: the second one reads again and merges.
create or replace function public.atlas_vaults_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists atlas_vaults_touch on public.atlas_vaults;
create trigger atlas_vaults_touch
  before insert or update on public.atlas_vaults
  for each row execute function public.atlas_vaults_touch();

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
