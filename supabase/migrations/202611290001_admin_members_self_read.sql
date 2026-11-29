-- Allow an authenticated admin to read only their own BBC membership row.
-- This is required for the browser to confirm the signed-in user's application role.
create policy "Admins can read their own membership"
on public.admin_members
for select
to authenticated
using (user_id = (select auth.uid()));
