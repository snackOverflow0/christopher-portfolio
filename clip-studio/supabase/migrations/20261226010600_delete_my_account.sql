-- Lets people delete their own account, which app stores and privacy laws ask for.
-- Everything linked to the profile goes with it: clips, comments, likes, follows and messages.
-- The app removes the person's files from storage first, because files are deleted through the
-- storage API and not with SQL.

create or replace function public.delete_my_account(p_confirm text)
returns void language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  my_name text;
begin
  if me is null then raise exception 'Log in first'; end if;
  select username::text into my_name from public.profiles where id = me;
  if my_name is null or lower(trim(p_confirm)) is distinct from lower(my_name) then
    raise exception 'Type your username to confirm';
  end if;
  if public.is_moderator() then
    raise exception 'Staff accounts keep the moderation log. Ask an administrator to change your role first';
  end if;
  delete from auth.users where id = me;
end;
$$;

revoke execute on function public.delete_my_account(text) from public, anon;
grant execute on function public.delete_my_account(text) to authenticated;
