create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (
    name = btrim(name)
    and char_length(name) between 1 and 120
  ),
  message text not null check (
    message = btrim(message)
    and char_length(message) between 1 and 1000
  ),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

revoke all on table public.messages from public, anon, authenticated;
grant select, insert on table public.messages to anon, authenticated;

drop policy if exists messages_public_read on public.messages;
create policy messages_public_read
  on public.messages
  for select
  to anon, authenticated
  using (true);

drop policy if exists messages_public_insert on public.messages;
create policy messages_public_insert
  on public.messages
  for insert
  to anon, authenticated
  with check (
    name = btrim(name)
    and char_length(trim(name)) between 1 and 120
    and message = btrim(message)
    and char_length(trim(message)) between 1 and 1000
  );
