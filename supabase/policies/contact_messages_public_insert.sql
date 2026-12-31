-- Removes the older browser-only insert path. The Edge Function now inserts
-- messages with its server-side service role key and applies rate limiting.
drop policy if exists contact_messages_public_insert on public.contact_messages;
revoke insert (name, email, message) on table public.contact_messages from anon;
revoke insert on table public.contact_messages from anon;
