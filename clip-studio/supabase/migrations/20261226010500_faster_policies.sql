-- The same rules as before, asking who the user is once per query instead of once per row.
-- Two rules also gain a check: a suspended account can no longer comment or go live
-- (publishing clips was already blocked).

alter policy "Users update their own profile" on public.profiles
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

alter policy "Read clips" on public.clips
  using (status = 'published' or creator_id = (select auth.uid()) or public.is_moderator());

alter policy "Creators publish clips" on public.clips
  with check (creator_id = (select auth.uid()) and not coalesce((select p.is_suspended from public.profiles p where p.id = (select auth.uid())), false));

alter policy "Creators edit clips, moderators moderate" on public.clips
  using (creator_id = (select auth.uid()) or public.is_moderator())
  with check (creator_id = (select auth.uid()) or public.is_moderator());

alter policy "Creators delete their clips" on public.clips
  using (creator_id = (select auth.uid()) or public.is_admin());

alter policy "Like as yourself" on public.likes
  with check (user_id = (select auth.uid()));

alter policy "Unlike your own" on public.likes
  using (user_id = (select auth.uid()));

alter policy "Saves are private" on public.saves
  using (user_id = (select auth.uid()));

alter policy "Save as yourself" on public.saves
  with check (user_id = (select auth.uid()));

alter policy "Unsave your own" on public.saves
  using (user_id = (select auth.uid()));

alter policy "Follow as yourself" on public.follows
  with check (follower_id = (select auth.uid()));

alter policy "Unfollow your own" on public.follows
  using (follower_id = (select auth.uid()));

alter policy "Comment as yourself" on public.comments
  with check (user_id = (select auth.uid()) and not coalesce((select p.is_suspended from public.profiles p where p.id = (select auth.uid())), false)
    and exists (select 1 from public.clips c where c.id = comments.clip_id and c.allow_comments and c.status = 'published'));

alter policy "Delete your comment or moderate" on public.comments
  using (user_id = (select auth.uid()) or public.is_moderator() or exists (select 1 from public.clips c where c.id = comments.clip_id and c.creator_id = (select auth.uid())));

alter policy "Record a share" on public.shares
  with check (user_id is null or user_id = (select auth.uid()));

alter policy "Creators read shares of their clips" on public.shares
  using (exists (select 1 from public.clips c where c.id = shares.clip_id and c.creator_id = (select auth.uid())) or public.is_admin());

alter policy "Record a view" on public.views
  with check (viewer_id is null or viewer_id = (select auth.uid()));

alter policy "Creators read views of their clips" on public.views
  using (exists (select 1 from public.clips c where c.id = views.clip_id and c.creator_id = (select auth.uid())) or public.is_admin());

alter policy "Report as yourself" on public.reports
  with check (reporter_id = (select auth.uid()));

alter policy "See your reports, moderators see all" on public.reports
  using (reporter_id = (select auth.uid()) or public.is_moderator());

alter policy "Read moderation history" on public.moderation_actions
  using (public.is_moderator() or exists (select 1 from public.clips c where c.id = moderation_actions.clip_id and c.creator_id = (select auth.uid())));

alter policy "Creators appeal their own clips" on public.appeals
  with check (creator_id = (select auth.uid()) and exists (select 1 from public.clips c where c.id = appeals.clip_id and c.creator_id = (select auth.uid())));

alter policy "Read appeals" on public.appeals
  using (creator_id = (select auth.uid()) or public.is_moderator());

alter policy "Read your notifications" on public.notifications
  using (user_id = (select auth.uid()));

alter policy "Mark your notifications read" on public.notifications
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

alter policy "Clear your notifications" on public.notifications
  using (user_id = (select auth.uid()));

alter policy "Manage your push devices" on public.push_subscriptions
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

alter policy "Go live as yourself" on public.live_streams
  with check (host_id = (select auth.uid()) and status = 'live' and not coalesce((select p.is_suspended from public.profiles p where p.id = (select auth.uid())), false));

-- Admins already see every effect through the public read rule, so split "all" into writes only.
drop policy if exists "Admins manage effects" on public.ar_effects;
drop policy if exists "Admins add effects" on public.ar_effects;
create policy "Admins add effects" on public.ar_effects for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins edit effects" on public.ar_effects;
create policy "Admins edit effects" on public.ar_effects for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete effects" on public.ar_effects;
create policy "Admins delete effects" on public.ar_effects for delete to authenticated using (public.is_admin());

-- Runs by itself when a table is created. Nobody needs to call it through the API.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
