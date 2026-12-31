-- Allows the public portfolio form to submit contact messages.
-- Does not grant read access and does not create or alter the table.
grant insert (name, email, message) on table public.contact_messages to anon;

drop policy if exists contact_messages_public_insert on public.contact_messages;
create policy contact_messages_public_insert
on public.contact_messages
for insert
to anon
with check (
  char_length(btrim(name)) between 2 and 120
  and char_length(btrim(email)) between 3 and 254
  and btrim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  and char_length(btrim(message)) between 1 and 5000
);
