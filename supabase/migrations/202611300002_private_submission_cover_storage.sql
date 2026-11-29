-- Keep author-submitted cover files private until BBC has cleared rights and publication.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('submission-covers','submission-covers',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "BBC admins can view submitted book covers" on storage.objects;
create policy "BBC admins can view submitted book covers"
on storage.objects for select to authenticated
using (bucket_id='submission-covers' and private.is_admin());
