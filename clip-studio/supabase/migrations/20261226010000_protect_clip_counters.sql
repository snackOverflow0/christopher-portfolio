-- Counts on clips and comments change only through the counter triggers.
-- Before this, a creator could set view_count or like_count on their own clip through the API.
--
-- The guards run as the caller. A direct write from the app arrives as "authenticated" or "anon".
-- The counter triggers are security definer, so their updates arrive as the owner and pass.
-- Protected values are put back silently instead of raising, so an app that sends the whole row
-- when it edits a caption keeps working.

create or replace function public.guard_clip_counters()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;

  if tg_op = 'INSERT' then
    new.status        := 'published';
    new.view_count    := 0;
    new.like_count    := 0;
    new.comment_count := 0;
    new.share_count   := 0;
    new.save_count    := 0;
    new.created_at    := now();
    new.updated_at    := now();
  else
    new.creator_id    := old.creator_id;
    new.view_count    := old.view_count;
    new.like_count    := old.like_count;
    new.comment_count := old.comment_count;
    new.share_count   := old.share_count;
    new.save_count    := old.save_count;
    new.created_at    := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists clips_guard_counters on public.clips;
create trigger clips_guard_counters before insert or update on public.clips
  for each row execute function public.guard_clip_counters();

create or replace function public.guard_comment_insert()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.like_count := 0;
    new.created_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists comments_guard_insert on public.comments;
create trigger comments_guard_insert before insert on public.comments
  for each row execute function public.guard_comment_insert();

revoke execute on function public.guard_clip_counters(), public.guard_comment_insert()
  from public, anon, authenticated;
