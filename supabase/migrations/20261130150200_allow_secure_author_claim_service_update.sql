create or replace function private.guard_author_self_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(),'') <> 'service_role' and not private.is_admin() then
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
