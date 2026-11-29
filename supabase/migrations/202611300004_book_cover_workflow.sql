alter table public.books add column if not exists cover_storage_path text;
alter table public.books add column if not exists cover_rights_note text;
comment on column public.books.cover_storage_path is 'Private source object path for the cover while awaiting publication rights clearance.';
comment on column public.books.cover_rights_note is 'Private admin-only record of cover permission, licence, or public-domain evidence.';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
 ('book-covers-private','book-covers-private',false,5242880,array['image/jpeg','image/png','image/webp']),
 ('book-covers','book-covers',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
 public=excluded.public,
 file_size_limit=excluded.file_size_limit,
 allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "BBC admins manage private book covers" on storage.objects;
create policy "BBC admins manage private book covers"
on storage.objects for all to authenticated
using (bucket_id='book-covers-private' and private.is_admin())
with check (bucket_id='book-covers-private' and private.is_admin());

drop policy if exists "Public can view published book covers" on storage.objects;
create policy "Public can view published book covers"
on storage.objects for select to anon,authenticated
using (bucket_id='book-covers');
