-- Prevent concurrent submissions from creating duplicate author profiles.
-- The live audit found no duplicate non-empty author emails before this index was added.
create unique index if not exists authors_email_lower_uidx
on public.authors (lower(email))
where email is not null and length(trim(email)) > 0;

drop index if exists public.authors_email_lower_idx;