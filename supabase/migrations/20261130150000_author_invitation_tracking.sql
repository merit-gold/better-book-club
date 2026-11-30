-- Private invitation tracking for author account creation and retries.
create table if not exists public.author_invitations (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors(id) on delete cascade,
  email text not null,
  status text not null default 'not_sent'
    check (status in ('not_sent','pending','sent','failed','accepted')),
  invited_by uuid references auth.users(id) on delete set null,
  auth_user_id uuid references auth.users(id) on delete set null,
  invited_at timestamptz,
  accepted_at timestamptz,
  last_error text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(author_id)
);
create index if not exists author_invitations_status_idx
  on public.author_invitations(status, updated_at desc);
alter table public.author_invitations enable row level security;
drop policy if exists "BBC admins can manage author invitations" on public.author_invitations;
create policy "BBC admins can manage author invitations"
  on public.author_invitations for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());
grant select, insert, update on public.author_invitations to authenticated;
grant all on public.author_invitations to service_role;
