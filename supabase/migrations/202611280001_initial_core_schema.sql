-- Better Book Club: Phase 1 database foundation
-- Apply with Supabase CLI after linking a founder-owned Supabase project.
-- No secrets or user data belong in this migration.

create extension if not exists pgcrypto;

create type public.admin_role as enum ('owner', 'admin', 'editor');
create type public.book_review_status as enum ('draft', 'pending_review', 'approved', 'rejected');
create type public.publication_status as enum ('unpublished', 'published', 'archived');
create type public.submission_status as enum ('pending_review', 'in_review', 'approved', 'rejected', 'withdrawn');
create type public.post_origin as enum ('admin_created', 'external_submission');
create type public.post_status as enum ('draft', 'published', 'unpublished', 'archived');

create table public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.admin_role not null default 'editor',
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.authors (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  email text,
  website_url text,
  biography text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint authors_email_nonempty check (email is null or length(trim(email)) > 3)
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  author_id uuid references public.authors(id) on delete set null,
  author_name text not null,
  description text,
  genre text,
  publication_date text,
  series text,
  cover_url text,
  cover_source_url text,
  cover_credit text,
  cover_rights_status text not null default 'unverified'
    check (cover_rights_status in ('unverified', 'permission_granted', 'licensed', 'public_domain', 'not_cleared')),
  source_url text,
  source_name text,
  detail_source_url text,
  review_status public.book_review_status not null default 'draft',
  publication_status public.publication_status not null default 'unpublished',
  approved_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.book_collections (
  book_id uuid not null references public.books(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete restrict,
  position integer not null default 0,
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users(id) on delete set null,
  primary key (book_id, collection_id)
);

create table public.book_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null,
  submitter_email text not null,
  author_name text not null,
  book_title text not null,
  book_description text,
  genre text,
  book_url text,
  author_website_url text,
  cover_url text,
  consent_to_contact boolean not null default false,
  status public.submission_status not null default 'pending_review',
  admin_notes text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  converted_book_id uuid references public.books(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body text not null default '',
  cover_image_url text,
  origin public.post_origin not null default 'admin_created',
  status public.post_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index books_publication_idx on public.books (publication_status, review_status);
create index books_author_idx on public.books (author_id);
create index book_collections_collection_position_idx on public.book_collections (collection_id, position);
create index submissions_status_created_idx on public.book_submissions (status, created_at desc);
create index posts_public_status_idx on public.posts (status, published_at desc) where deleted_at is null;
create index audit_entity_idx on public.admin_audit_log (entity_type, entity_id, created_at desc);

create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_members am
    where am.user_id = (select auth.uid())
  );
$$;

create or replace function private.has_admin_role(allowed_roles public.admin_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_members am
    where am.user_id = (select auth.uid())
      and am.role = any(allowed_roles)
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke all on function private.is_admin() from public;
revoke all on function private.has_admin_role(public.admin_role[]) from public;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.has_admin_role(public.admin_role[]) to authenticated;

create trigger admin_members_set_updated_at before update on public.admin_members
for each row execute function public.set_updated_at();
create trigger authors_set_updated_at before update on public.authors
for each row execute function public.set_updated_at();
create trigger collections_set_updated_at before update on public.collections
for each row execute function public.set_updated_at();
create trigger books_set_updated_at before update on public.books
for each row execute function public.set_updated_at();
create trigger submissions_set_updated_at before update on public.book_submissions
for each row execute function public.set_updated_at();
create trigger posts_set_updated_at before update on public.posts
for each row execute function public.set_updated_at();

-- RLS is enabled on every application table. No public write policies are
-- created in this foundation migration. Public submission intake is added
-- later with server-side validation and abuse protection.
alter table public.admin_members enable row level security;
alter table public.authors enable row level security;
alter table public.collections enable row level security;
alter table public.books enable row level security;
alter table public.book_collections enable row level security;
alter table public.book_submissions enable row level security;
alter table public.posts enable row level security;
alter table public.admin_audit_log enable row level security;

-- Public catalogue reads: only approved, published, non-deleted books.
create policy "Public can read published books"
on public.books for select to anon, authenticated
using (
  review_status = 'approved'
  and publication_status = 'published'
  and deleted_at is null
);

create policy "Public can read active collections"
on public.collections for select to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.book_collections bc
    join public.books b on b.id = bc.book_id
    where bc.collection_id = collections.id
      and b.review_status = 'approved'
      and b.publication_status = 'published'
      and b.deleted_at is null
  )
);

create policy "Public can read published book collection links"
on public.book_collections for select to anon, authenticated
using (
  exists (
    select 1 from public.books b
    where b.id = book_collections.book_id
      and b.review_status = 'approved'
      and b.publication_status = 'published'
      and b.deleted_at is null
  )
);

create policy "Public can read published posts"
on public.posts for select to anon, authenticated
using (status = 'published' and deleted_at is null);

-- Admin access is role-gated in the database, not by hidden frontend routes.
create policy "Admins manage admin members"
on public.admin_members for all to authenticated
using (private.has_admin_role(array['owner','admin']::public.admin_role[]))
with check (public.has_admin_role(array['owner','admin']::public.admin_role[]));

create policy "Admins manage authors"
on public.authors for all to authenticated
using (private.is_admin())
with check (public.is_admin());

create policy "Admins manage collections"
on public.collections for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins manage books"
on public.books for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins manage book collection links"
on public.book_collections for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins manage submissions"
on public.book_submissions for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins manage posts"
on public.posts for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins read audit log"
on public.admin_audit_log for select to authenticated
using (public.is_admin());

create policy "Admins insert audit log"
on public.admin_audit_log for insert to authenticated
with check (public.is_admin());

-- Explicit grants are required for Data API access on newly created projects.
-- RLS policies remain the row-level security boundary.
grant select on public.books, public.collections, public.book_collections, public.posts to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Seed the five editorial collection destinations. This is reference data only.
insert into public.collections (slug, name, description, sort_order) values
  ('featured', 'Featured Books', 'Books selected for the main BBC feature area.', 1),
  ('recommended', 'Recommended Books', 'Books recommended by Better Book Club.', 2),
  ('worth-discovering', 'Worth Discovering', 'Books selected for readers to explore.', 3),
  ('coming-soon', 'Coming Soon', 'Approved books scheduled for a future feature.', 4),
  ('past-features', 'Past Features', 'Books previously featured by Better Book Club.', 5)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    sort_order = excluded.sort_order;
