create or replace function private.audit_author_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action text;
  v_id uuid;
  v_details jsonb;
begin
  if tg_op='INSERT' then
    v_action:='author.created';v_id:=new.id;
    v_details:=jsonb_build_object('display_name',new.display_name);
  elsif tg_op='DELETE' then
    v_action:='author.deleted';v_id:=old.id;
    v_details:=jsonb_build_object('display_name',old.display_name,'hard_delete',true);
  else
    v_action:='author.updated';v_id:=new.id;
    v_details:=jsonb_build_object('display_name',new.display_name);
  end if;
  insert into public.admin_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),v_action,'author',v_id,v_details);
  return case when tg_op='DELETE' then old else new end;
end;
$$;
revoke all on function private.audit_author_changes() from public;
create trigger authors_audit_changes after insert or update or delete on public.authors
for each row execute function private.audit_author_changes();
