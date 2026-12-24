create table if not exists public.galactic_rooms (
  room_code text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.galactic_rooms enable row level security;
drop policy if exists "room read for anon" on public.galactic_rooms;
drop policy if exists "room write for anon" on public.galactic_rooms;
create policy "room read for anon" on public.galactic_rooms for select to anon using (true);
create policy "room write for anon" on public.galactic_rooms for all to anon using (true) with check (true);
alter publication supabase_realtime add table public.galactic_rooms;