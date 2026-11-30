-- Keep the author contact email in sync only after Supabase Auth confirms an email change.
-- Existing submission and invitation email fields remain historical snapshots.
create or replace function private.sync_author_email_from_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    perform set_config('bbc.sync_author_email', 'on', true);
    update public.authors
       set email = new.email
     where auth_user_id = new.id;
    perform set_config('bbc.sync_author_email', '', true);
  end if;
  return new;
end;
$$;

revoke all on function private.sync_author_email_from_auth_user() from public, anon, authenticated, service_role;

-- Preserve the existing author self-update guard. The only privileged exception
-- is the internal Auth trigger path, and it may change email only.
create or replace function private.guard_author_self_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(),'') <> 'service_role' and not private.is_admin() then
    if coalesce(current_setting('bbc.sync_author_email', true), '') = 'on'
       and new.email is distinct from old.email
       and (to_jsonb(new) - 'email' - 'updated_at')
           = (to_jsonb(old) - 'email' - 'updated_at') then
      return new;
    end if;

    if old.auth_user_id is distinct from auth.uid()
       or new.auth_user_id is distinct from old.auth_user_id
       or new.email is distinct from old.email
       or new.created_at is distinct from old.created_at then
      raise exception 'Authors may only update their own public profile fields.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.guard_author_self_update() from public, anon, authenticated, service_role;

drop trigger if exists sync_author_email_after_auth_change on auth.users;
create trigger sync_author_email_after_auth_change
after update of email on auth.users
for each row
when (old.email is distinct from new.email)
execute function private.sync_author_email_from_auth_user();
