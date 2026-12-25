-- Reports, appeals and live streams always start in their first state.
-- Before this, someone could file an appeal that was already "approved".

create or replace function public.guard_first_state()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;

  if tg_table_name = 'reports' then
    new.status      := 'open';
    new.resolved_at := null;
  elsif tg_table_name = 'appeals' then
    new.status        := 'pending';
    new.decided_by    := null;
    new.decided_at    := null;
    new.decision_note := '';
  elsif tg_table_name = 'live_streams' then
    new.viewers      := 0;
    new.peak_viewers := 0;
    new.hearts       := 0;
    new.comments     := 0;
    new.started_at   := now();
    new.last_seen_at := now();
    new.ended_at     := null;
  end if;
  return new;
end;
$$;

drop trigger if exists reports_first_state on public.reports;
create trigger reports_first_state before insert on public.reports
  for each row execute function public.guard_first_state();

drop trigger if exists appeals_first_state on public.appeals;
create trigger appeals_first_state before insert on public.appeals
  for each row execute function public.guard_first_state();

drop trigger if exists live_streams_first_state on public.live_streams;
create trigger live_streams_first_state before insert on public.live_streams
  for each row execute function public.guard_first_state();

revoke execute on function public.guard_first_state() from public, anon, authenticated;
