-- 1. A finished duel can no longer be changed.
--    Before this, a player could send a higher score days later and take the win.
--    Both phones report at the end of a match, so late results are accepted for 30 seconds.

create or replace function public.finish_duel(p_duel uuid, p_my_hits int, p_their_hits int)
returns public.duels language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  d public.duels;
begin
  select * into d from public.duels where id = p_duel for update;
  if not found or me is null or me not in (d.host_id, d.guest_id) then
    raise exception 'Not your duel';
  end if;
  if d.status not in ('live', 'finished') then raise exception 'This duel is not running'; end if;
  if d.status = 'finished' and d.ended_at < now() - interval '30 seconds' then
    return d;
  end if;
  if p_my_hits < 0 or p_their_hits < 0 or p_my_hits > 500 or p_their_hits > 500 then
    raise exception 'Score out of range';
  end if;
  if me = d.host_id then
    d.host_hits := greatest(d.host_hits, p_my_hits);
    d.guest_hits := greatest(d.guest_hits, p_their_hits);
  else
    d.guest_hits := greatest(d.guest_hits, p_my_hits);
    d.host_hits := greatest(d.host_hits, p_their_hits);
  end if;
  update public.duels set
    host_hits = d.host_hits, guest_hits = d.guest_hits, status = 'finished',
    ended_at = coalesce(ended_at, now()),
    winner_id = case when d.host_hits > d.guest_hits then d.host_id
                     when d.guest_hits > d.host_hits then d.guest_id end
  where id = d.id returning * into d;
  return d;
end;
$$;

revoke execute on function public.finish_duel(uuid, int, int) from public, anon;
grant execute on function public.finish_duel(uuid, int, int) to authenticated;

-- 2. End what people left behind: a closed tab keeps a stream "live" forever, and because a host
--    can have only one live stream, it also stops them from going live again.
create or replace function private.close_stale_sessions()
returns void language plpgsql security definer set search_path = public, private as $$
begin
  update public.live_streams
     set status = 'ended', ended_at = last_seen_at, viewers = 0
   where status = 'live' and last_seen_at < now() - interval '5 minutes';

  update public.duels
     set status = 'cancelled', ended_at = now()
   where status = 'waiting' and created_at < now() - interval '30 minutes';

  update public.duels
     set status = 'finished', ended_at = now(),
         winner_id = case when host_hits > guest_hits then host_id
                          when guest_hits > host_hits then guest_id end
   where status = 'live' and started_at + make_interval(secs => seconds) < now() - interval '5 minutes';

  delete from private.view_guard where last_at < now() - interval '1 day';
end;
$$;
revoke execute on function private.close_stale_sessions() from public, anon, authenticated;

-- Runs every minute where pg_cron exists (it does on Supabase, not in the local tests).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('close-stale-sessions', '* * * * *', 'select private.close_stale_sessions()');
  end if;
end;
$$;
