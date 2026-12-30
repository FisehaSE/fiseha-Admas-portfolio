create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null default '' check (char_length(subject) <= 160),
  message text not null check (char_length(message) between 1 and 5000)
);

alter table public.contact_messages enable row level security;
revoke all on table public.contact_messages from public, anon, authenticated;
grant all on table public.contact_messages to service_role;

create table if not exists public.contact_rate_limits (
  fingerprint text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0)
);

alter table public.contact_rate_limits enable row level security;
revoke all on table public.contact_rate_limits from public, anon, authenticated;
grant all on table public.contact_rate_limits to service_role;

create or replace function public.consume_contact_rate_limit(
  p_fingerprint text,
  p_max_requests integer default 5,
  p_window_seconds integer default 600
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_limit public.contact_rate_limits%rowtype;
begin
  if p_fingerprint is null or p_fingerprint = '' or p_max_requests < 1 or p_window_seconds < 1 then
    return false;
  end if;

  insert into public.contact_rate_limits (fingerprint, window_started_at, request_count)
  values (p_fingerprint, v_now, 0)
  on conflict (fingerprint) do nothing;

  select * into v_limit
  from public.contact_rate_limits
  where fingerprint = p_fingerprint
  for update;

  if v_now - v_limit.window_started_at >= make_interval(secs => p_window_seconds) then
    update public.contact_rate_limits
    set window_started_at = v_now, request_count = 1
    where fingerprint = p_fingerprint;
    return true;
  end if;

  if v_limit.request_count >= p_max_requests then
    return false;
  end if;

  update public.contact_rate_limits
  set request_count = request_count + 1
  where fingerprint = p_fingerprint;
  return true;
end;
$$;

revoke all on function public.consume_contact_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_contact_rate_limit(text, integer, integer) to service_role;
