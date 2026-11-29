-- Secure, transactional conversion of an approved author submission into a canonical BBC book.
create or replace function public.approve_book_submission(
  p_submission_id uuid,
  p_collection_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission public.book_submissions%rowtype;
  v_author_id uuid;
  v_book_id uuid;
  v_slug text;
  v_collection_id uuid;
begin
  if not private.is_admin() then
    raise exception 'Administrator access required.';
  end if;
  if p_collection_ids is null or cardinality(p_collection_ids) = 0 then
    raise exception 'Select at least one catalogue collection.';
  end if;

  select * into v_submission
  from public.book_submissions
  where id = p_submission_id and deleted_at is null
  for update;

  if not found then raise exception 'Submission not found.'; end if;
  if v_submission.status not in ('pending_review','in_review') then
    raise exception 'Only pending or in-review submissions can be approved.';
  end if;

  select id into v_author_id
  from public.authors
  where lower(display_name) = lower(v_submission.author_name)
  order by created_at
  limit 1;

  if v_author_id is null then
    insert into public.authors(display_name, website_url, email)
    values(v_submission.author_name, v_submission.author_website_url, v_submission.submitter_email)
    returning id into v_author_id;
  end if;

  v_slug := trim(both '-' from regexp_replace(lower(v_submission.book_title), '[^a-z0-9]+', '-', 'g'));
  if v_slug = '' then v_slug := 'book'; end if;
  if exists(select 1 from public.books where slug = v_slug) then
    v_slug := v_slug || '-' || substr(replace(p_submission_id::text,'-',''),1,8);
  end if;

  insert into public.books(
    slug,title,author_id,author_name,description,genre,cover_url,source_url,
    detail_source_url,cover_rights_status,review_status,publication_status,
    approved_at,approved_by
  ) values (
    v_slug,v_submission.book_title,v_author_id,v_submission.author_name,
    v_submission.book_description,v_submission.genre,v_submission.cover_url,
    v_submission.book_url,v_submission.book_url,'unverified','approved','unpublished',
    now(),auth.uid()
  ) returning id into v_book_id;

  foreach v_collection_id in array p_collection_ids loop
    if not exists(select 1 from public.collections where id=v_collection_id and is_active=true) then
      raise exception 'One of the selected collections is unavailable.';
    end if;
    insert into public.book_collections(book_id,collection_id,assigned_by)
    values(v_book_id,v_collection_id,auth.uid());
  end loop;

  update public.book_submissions
  set status='approved', reviewed_by=auth.uid(), reviewed_at=now(), converted_book_id=v_book_id
  where id=p_submission_id;

  return v_book_id;
end;
$$;

revoke all on function public.approve_book_submission(uuid,uuid[]) from public, anon;
grant execute on function public.approve_book_submission(uuid,uuid[]) to authenticated;

create or replace function private.audit_submission_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action text;
begin
  if tg_op='INSERT' then
    v_action := 'submission.created';
  elsif old.status is distinct from new.status then
    v_action := 'submission.status_changed';
  elsif old.deleted_at is distinct from new.deleted_at and new.deleted_at is not null then
    v_action := 'submission.soft_deleted';
  else
    v_action := 'submission.updated';
  end if;
  insert into public.admin_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),v_action,'submission',coalesce(new.id,old.id),
    jsonb_build_object('status',coalesce(new.status,old.status),'book_title',coalesce(new.book_title,old.book_title),'converted_book_id',new.converted_book_id));
  return case when tg_op='DELETE' then old else new end;
end;
$$;
revoke all on function private.audit_submission_changes() from public;
create trigger submissions_audit_changes
after insert or update or delete on public.book_submissions
for each row execute function private.audit_submission_changes();
