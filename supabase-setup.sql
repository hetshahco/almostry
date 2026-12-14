-- Run this once in Supabase → SQL Editor → New query → Run.
-- One row per person holds all their Almostry data. Each signed-in person
-- can only read and write their own row.

create table if not exists public.finance (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.finance enable row level security;

drop policy if exists "read own" on public.finance;
drop policy if exists "insert own" on public.finance;
drop policy if exists "update own" on public.finance;

create policy "read own"   on public.finance for select using (auth.uid() = user_id);
create policy "insert own" on public.finance for insert with check (auth.uid() = user_id);
create policy "update own" on public.finance for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Signed-in people may read and save (the rules above limit them to their own row);
-- signed-out visitors get nothing.
grant select, insert, update on table public.finance to authenticated;
revoke all on table public.finance from anon;
revoke truncate, references, trigger on table public.finance from authenticated;
