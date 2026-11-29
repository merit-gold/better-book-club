alter table public.book_submissions
  add column if not exists author_note text,
  add column if not exists account_creation_consent_at timestamptz;

comment on column public.book_submissions.author_note is 'Optional private note supplied by the author with the submission; distinct from BBC admin_notes.';
comment on column public.book_submissions.account_creation_consent_at is 'Timestamp recording explicit consent to create and invite the author to a BBC account.';
