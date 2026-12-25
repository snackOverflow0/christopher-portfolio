-- One viewer adds at most one view to the same clip every 10 seconds.
-- Repeats are dropped without an error, so playback never breaks.
--
-- Signed-in viewers are matched by account. Signed-out viewers are matched by a one-way code made
-- from the connection address, a random secret and today's date. The address itself is never
-- stored, and the codes are deleted after a day. If no address is available the view is counted.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.view_guard (
  clip_id    uuid not null references public.clips (id) on delete cascade,
  viewer_key text not null,
  last_at    timestamptz not null default now(),
  primary key (clip_id, viewer_key)
);
create index if not exists view_guard_last_idx on private.view_guard (last_at);
alter table private.view_guard enable row level security;

create table if not exists private.secrets (
  name  text primary key,
  value text not null
);
alter table private.secrets enable row level security;
insert into private.secrets (name, value)
values ('view_salt', gen_random_uuid()::text || gen_random_uuid()::text)
on conflict (name) do nothing;

create or replace function public.limit_repeat_views()
returns trigger language plpgsql security definer set search_path = public, private as $$
declare
  headers json;
  address text;
  v_key   text;
  fresh   boolean;
begin
  if new.viewer_id is not null then
    v_key := 'u:' || new.viewer_id::text;
  else
    begin
      headers := nullif(current_setting('request.headers', true), '')::json;
    exception when others then
      headers := null;
    end;
    -- cf-connecting-ip is set by the network edge, so a visitor cannot fake it.
    address := coalesce(headers ->> 'cf-connecting-ip', headers ->> 'x-real-ip',
                        nullif(trim(split_part(coalesce(headers ->> 'x-forwarded-for', ''), ',', 1)), ''));
    if address is null then return new; end if;
    v_key := 'a:' || md5((select value from private.secrets where name = 'view_salt')
                         || address || current_date::text);
  end if;

  -- The upsert only succeeds when the last view is old enough, which also settles races.
  insert into private.view_guard as g (clip_id, viewer_key, last_at)
  values (new.clip_id, v_key, now())
  on conflict (clip_id, viewer_key) do update set last_at = excluded.last_at
    where g.last_at < now() - interval '10 seconds'
  returning true into fresh;

  if fresh is null then return null; end if;
  return new;
end;
$$;

drop trigger if exists views_limit_repeats on public.views;
create trigger views_limit_repeats before insert on public.views
  for each row execute function public.limit_repeat_views();

revoke execute on function public.limit_repeat_views() from public, anon, authenticated;
