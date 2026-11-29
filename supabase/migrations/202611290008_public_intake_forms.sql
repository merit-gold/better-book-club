-- Private intake storage for Better Book Club reader interest and contact messages.
create table public.reader_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 2 and 160),
  email text not null check (length(trim(email)) between 6 and 320),
  country text,
  interests text[] not null default '{}',
  reading_preferences text,
  note text,
  consent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','reviewing','contacted','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reader_applications_interests_valid check (
    cardinality(interests) > 0 and interests <@ array['founding_readers','beta_reading','arc']::text[]
  )
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 2 and 160),
  email text not null check (length(trim(email)) between 6 and 320),
  topic text not null check (topic in ('general','book_information','author_enquiry','reader_enquiry','correction_copyright','privacy_request','other')),
  subject text not null check (length(trim(subject)) between 3 and 160),
  message text not null check (length(trim(message)) between 10 and 5000),
  consent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reader_applications_status_created_idx on public.reader_applications(status, created_at desc);
create index reader_applications_email_created_idx on public.reader_applications(lower(email), created_at desc);
create index contact_messages_status_created_idx on public.contact_messages(status, created_at desc);
create index contact_messages_email_created_idx on public.contact_messages(lower(email), created_at desc);

create trigger reader_applications_set_updated_at before update on public.reader_applications
for each row execute function public.set_updated_at();
create trigger contact_messages_set_updated_at before update on public.contact_messages
for each row execute function public.set_updated_at();

alter table public.reader_applications enable row level security;
alter table public.contact_messages enable row level security;

revoke all on public.reader_applications, public.contact_messages from anon, authenticated;
grant select, update on public.reader_applications, public.contact_messages to authenticated;
grant all on public.reader_applications, public.contact_messages to service_role;

create policy "Admins manage reader applications"
on public.reader_applications for all to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy "Admins manage contact messages"
on public.contact_messages for all to authenticated
using (private.is_admin())
with check (private.is_admin());