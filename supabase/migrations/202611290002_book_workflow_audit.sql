-- BBC book workflow safeguards and immutable audit trail.
create or replace function private.guard_book_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.publication_status = 'published' then
    if new.review_status <> 'approved' then
      raise exception 'A book must be approved before it can be published.';
    end if;
    if new.cover_rights_status not in ('permission_granted', 'licensed', 'public_domain') then
      raise exception 'Cover rights must be verified before a book can be published.';
    end if;
    if new.deleted_at is not null then
      raise exception 'A deleted book cannot be published.';
    end if;
  end if;
  return new;
end;
$$;

create trigger books_guard_publication
before insert or update of review_status, publication_status, cover_rights_status, deleted_at
on public.books
for each row execute function private.guard_book_publication();

create or replace function private.audit_book_changes()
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
  if tg_op = 'INSERT' then
    v_action := 'book.created';
    v_id := new.id;
    v_details := jsonb_build_object('title', new.title, 'slug', new.slug, 'review_status', new.review_status);
  elsif tg_op = 'DELETE' then
    v_action := 'book.deleted';
    v_id := old.id;
    v_details := jsonb_build_object('title', old.title, 'slug', old.slug, 'hard_delete', true);
  else
    v_id := new.id;
    if old.deleted_at is null and new.deleted_at is not null then
      v_action := 'book.soft_deleted';
    elsif old.review_status is distinct from new.review_status then
      v_action := 'book.review_status_changed';
    elsif old.publication_status is distinct from new.publication_status then
      v_action := 'book.publication_status_changed';
    else
      v_action := 'book.updated';
    end if;
    v_details := jsonb_build_object(
      'title', new.title,
      'slug', new.slug,
      'review_status', new.review_status,
      'publication_status', new.publication_status,
      'previous_review_status', old.review_status,
      'previous_publication_status', old.publication_status
    );
  end if;
  insert into public.admin_audit_log(actor_user_id, action, entity_type, entity_id, details)
  values (auth.uid(), v_action, 'book', v_id, v_details);
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

revoke all on function private.guard_book_publication() from public;
revoke all on function private.audit_book_changes() from public;
create trigger books_audit_changes
after insert or update or delete on public.books
for each row execute function private.audit_book_changes();

-- Collection membership changes are logged as well.
create or replace function private.audit_book_collection_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_book_id uuid;
  v_collection_id uuid;
  v_action text;
begin
  if tg_op = 'DELETE' then
    v_book_id := old.book_id;
    v_collection_id := old.collection_id;
    v_action := 'book.collection_removed';
  else
    v_book_id := new.book_id;
    v_collection_id := new.collection_id;
    v_action := 'book.collection_assigned';
  end if;
  insert into public.admin_audit_log(actor_user_id, action, entity_type, entity_id, details)
  values (auth.uid(), v_action, 'book', v_book_id,
    jsonb_build_object('collection_id', v_collection_id));
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke all on function private.audit_book_collection_changes() from public;
create trigger book_collections_audit_changes
after insert or delete on public.book_collections
for each row execute function private.audit_book_collection_changes();
