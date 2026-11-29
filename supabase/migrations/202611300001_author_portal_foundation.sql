-- Author accounts, private author dashboard access, and author-visible status history.
alter table public.authors
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null,
  add column if not exists social_links jsonb not null default '[]'::jsonb,
  add column if not exists avatar_url text,
  add column if not exists profile_completed_at timestamptz;

create unique index if not exists authors_auth_user_id_uidx
  on public.authors(auth_user_id) where auth_user_id is not null;
create index if not exists authors_email_lower_idx on public.authors(lower(email)) where email is not null;

alter table public.book_submissions
  add column if not exists author_id uuid references public.authors(id) on delete set null,
  add column if not exists account_invite_sent_at timestamptz,
  add column if not exists account_claimed_at timestamptz,
  add column if not exists cover_storage_path text;

alter table public.books
  add column if not exists external_read_url text;

create table if not exists public.author_status_events (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors(id) on delete cascade,
  submission_id uuid references public.book_submissions(id) on delete set null,
  book_id uuid references public.books(id) on delete set null,
  event_key text not null,
  public_message text not null,
  created_at timestamptz not null default now()
);
create index if not exists author_status_events_author_created_idx
  on public.author_status_events(author_id, created_at desc);
create index if not exists book_submissions_author_created_idx
  on public.book_submissions(author_id, created_at desc);
create index if not exists books_author_id_idx on public.books(author_id);

alter table public.author_status_events enable row level security;

drop policy if exists "Authors can read their own profile" on public.authors;
create policy "Authors can read their own profile"
  on public.authors for select to authenticated
  using (auth_user_id = (select auth.uid()));
drop policy if exists "Authors can update their own profile" on public.authors;
create policy "Authors can update their own profile"
  on public.authors for update to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

drop policy if exists "Authors can read their own submissions" on public.book_submissions;
create policy "Authors can read their own submissions"
  on public.book_submissions for select to authenticated
  using (author_id in (select id from public.authors where auth_user_id = (select auth.uid())));
drop policy if exists "Authors can read their own books" on public.books;
create policy "Authors can read their own books"
  on public.books for select to authenticated
  using (author_id in (select id from public.authors where auth_user_id = (select auth.uid())));
drop policy if exists "Authors can read their own status history" on public.author_status_events;
create policy "Authors can read their own status history"
  on public.author_status_events for select to authenticated
  using (author_id in (select id from public.authors where auth_user_id = (select auth.uid())));

grant select, update on public.authors to authenticated;
grant select on public.book_submissions, public.books, public.author_status_events to authenticated;
grant select, insert, update, delete on public.author_status_events to authenticated;

create or replace function private.guard_author_self_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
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
revoke all on function private.guard_author_self_update() from public;
drop trigger if exists authors_guard_self_update on public.authors;
create trigger authors_guard_self_update before update on public.authors
for each row execute function private.guard_author_self_update();

create or replace function private.record_author_submission_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author_id uuid;
  v_key text;
  v_message text;
begin
  v_author_id := coalesce(new.author_id, old.author_id);
  if v_author_id is null then return case when tg_op='DELETE' then old else new end; end if;

  if tg_op='INSERT' then
    v_key := 'submitted';
    v_message := 'Your book submission has been received by Better Book Club.';
  elsif old.status is distinct from new.status then
    v_key := 'submission_' || new.status::text;
    v_message := case new.status
      when 'in_review' then 'Your book is now under editorial review.'
      when 'approved' then 'Your book has been approved for the BBC catalogue. Publication may follow after final checks.'
      when 'rejected' then 'BBC has completed its review and is unable to accept this submission.'
      when 'withdrawn' then 'This submission has been withdrawn.'
      else 'Your submission status has been updated.' end;
  else
    return new;
  end if;

  insert into public.author_status_events(author_id,submission_id,book_id,event_key,public_message)
  values(v_author_id,coalesce(new.id,old.id),new.converted_book_id,v_key,v_message);
  return new;
end;
$$;
revoke all on function private.record_author_submission_event() from public;
drop trigger if exists submissions_author_status_event on public.book_submissions;
create trigger submissions_author_status_event
after insert or update of status on public.book_submissions
for each row execute function private.record_author_submission_event();

create or replace function private.record_author_book_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_message text;
begin
  if new.author_id is null then return new; end if;
  if old.publication_status is distinct from new.publication_status then
    v_key := 'book_' || new.publication_status::text;
    v_message := case new.publication_status
      when 'published' then 'Your book is now publicly listed on Better Book Club.'
      when 'unpublished' then 'Your book is no longer publicly listed on Better Book Club.'
      when 'archived' then 'Your book has been moved to the BBC archive.'
      else 'Your book publication status has changed.' end;
  elsif old.deleted_at is distinct from new.deleted_at and new.deleted_at is not null then
    v_key := 'book_removed';
    v_message := 'Your book has been removed from the active BBC catalogue.';
  else
    return new;
  end if;
  insert into public.author_status_events(author_id,book_id,event_key,public_message)
  values(new.author_id,new.id,v_key,v_message);
  return new;
end;
$$;
revoke all on function private.record_author_book_event() from public;
drop trigger if exists books_author_status_event on public.books;
create trigger books_author_status_event
after update of publication_status, deleted_at on public.books
for each row execute function private.record_author_book_event();

-- Link an approved submission to the author account that owns it, preserving one profile across multiple books.
create or replace function public.approve_book_submission(
  p_submission_id uuid,
  p_collection_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
begin
  return private.approve_book_submission_internal(p_submission_id,p_collection_ids);
end;
$$;

create or replace function private.approve_book_submission_internal(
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
  if not private.is_admin() then raise exception 'Administrator access required.'; end if;
  if p_collection_ids is null or cardinality(p_collection_ids)=0 then raise exception 'Select at least one catalogue collection.'; end if;
  select * into v_submission from public.book_submissions
    where id=p_submission_id and deleted_at is null for update;
  if not found then raise exception 'Submission not found.'; end if;
  if v_submission.status not in ('pending_review','in_review') then raise exception 'Only pending or in-review submissions can be approved.'; end if;

  v_author_id := v_submission.author_id;
  if v_author_id is null then
    select id into v_author_id from public.authors
      where lower(display_name)=lower(v_submission.author_name)
      and (email is null or lower(email)=lower(v_submission.submitter_email))
      order by created_at limit 1;
  end if;
  if v_author_id is null then
    insert into public.authors(display_name,website_url,email)
      values(v_submission.author_name,v_submission.author_website_url,v_submission.submitter_email)
      returning id into v_author_id;
  end if;

  v_slug := trim(both '-' from regexp_replace(lower(v_submission.book_title),'[^a-z0-9]+','-','g'));
  if v_slug='' then v_slug:='book'; end if;
  if exists(select 1 from public.books where slug=v_slug) then
    v_slug:=v_slug||'-'||substr(replace(p_submission_id::text,'-',''),1,8);
  end if;

  insert into public.books(
    slug,title,author_id,author_name,description,genre,cover_url,source_url,
    detail_source_url,external_read_url,cover_rights_status,review_status,
    publication_status,approved_at,approved_by
  ) values (
    v_slug,v_submission.book_title,v_author_id,v_submission.author_name,
    v_submission.book_description,v_submission.genre,null,v_submission.book_url,
    v_submission.book_url,v_submission.book_url,'unverified','approved',
    'unpublished',now(),auth.uid()
  ) returning id into v_book_id;

  foreach v_collection_id in array p_collection_ids loop
    if not exists(select 1 from public.collections where id=v_collection_id and is_active=true) then
      raise exception 'One of the selected collections is unavailable.';
    end if;
    insert into public.book_collections(book_id,collection_id,assigned_by)
      values(v_book_id,v_collection_id,auth.uid());
  end loop;

  update public.book_submissions set status='approved',author_id=v_author_id,
    reviewed_by=auth.uid(),reviewed_at=now(),converted_book_id=v_book_id
    where id=p_submission_id;
  return v_book_id;
end;
$$;
revoke all on function private.approve_book_submission_internal(uuid,uuid[]) from public, anon, authenticated;
grant execute on function private.approve_book_submission_internal(uuid,uuid[]) to authenticated;
revoke all on function public.approve_book_submission(uuid,uuid[]) from public, anon;
grant execute on function public.approve_book_submission(uuid,uuid[]) to authenticated;
