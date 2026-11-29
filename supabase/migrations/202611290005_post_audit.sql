create or replace function private.audit_post_changes()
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
    v_action:='post.created';v_id:=new.id;
    v_details:=jsonb_build_object('title',new.title,'origin',new.origin,'status',new.status);
  elsif tg_op='DELETE' then
    v_action:='post.deleted';v_id:=old.id;
    v_details:=jsonb_build_object('title',old.title,'origin',old.origin,'hard_delete',true);
  else
    v_id:=new.id;
    if old.deleted_at is null and new.deleted_at is not null then v_action:='post.soft_deleted';
    elsif old.status is distinct from new.status then v_action:='post.status_changed';
    else v_action:='post.updated'; end if;
    v_details:=jsonb_build_object('title',new.title,'origin',new.origin,'status',new.status,'previous_status',old.status);
  end if;
  insert into public.admin_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),v_action,'post',v_id,v_details);
  return case when tg_op='DELETE' then old else new end;
end;
$$;
revoke all on function private.audit_post_changes() from public;
create trigger posts_audit_changes after insert or update or delete on public.posts
for each row execute function private.audit_post_changes();
