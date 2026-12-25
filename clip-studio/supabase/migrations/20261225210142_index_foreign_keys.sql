-- An index for each foreign key that had none. Deleting a clip or an account checks every table
-- that points at it, and without these each check reads the whole table.

create index if not exists likes_clip_idx                    on public.likes (clip_id);
create index if not exists saves_clip_idx                    on public.saves (clip_id);
create index if not exists clips_effect_idx                  on public.clips (effect_id);
create index if not exists comments_user_idx                 on public.comments (user_id);
create index if not exists comments_parent_idx               on public.comments (parent_id);
create index if not exists shares_user_idx                   on public.shares (user_id);
create index if not exists views_viewer_idx                  on public.views (viewer_id);
create index if not exists push_subscriptions_user_idx       on public.push_subscriptions (user_id);
create index if not exists reports_reporter_idx              on public.reports (reporter_id);
create index if not exists moderation_actions_report_idx     on public.moderation_actions (report_id);
create index if not exists moderation_actions_moderator_idx  on public.moderation_actions (moderator_id);
create index if not exists moderation_actions_appeal_idx     on public.moderation_actions (appeal_id);
create index if not exists appeals_clip_idx                  on public.appeals (clip_id);
create index if not exists appeals_creator_idx               on public.appeals (creator_id);
create index if not exists appeals_decided_by_idx            on public.appeals (decided_by);
create index if not exists notifications_actor_idx           on public.notifications (actor_id);
create index if not exists notifications_clip_idx            on public.notifications (clip_id);
create index if not exists duels_winner_idx                  on public.duels (winner_id);
