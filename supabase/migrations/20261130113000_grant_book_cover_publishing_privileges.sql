-- Allow the trusted publish-book-cover Edge Function to verify admins
-- and promote cleared cover images. The service_role key is server-side only.
-- Do not grant these privileges to anon or authenticated clients.
grant select on table public.admin_members to service_role;
grant select, update on table public.books to service_role;
