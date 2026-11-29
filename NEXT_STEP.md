# Better Book Club — Next Step

## Current state
- Active branch: `task-003/immersive-homepage-redesign`. Do not merge to `main` without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting for the static frontend. No paid plan or hosting deployment is authorized.
- Supabase Phase 1 core schema is applied to the development project.
- The founder's BBC Auth user is provisioned and has the `owner` role in `public.admin_members`.
- A first admin sign-in and dashboard shell now exists at `admin/index.html`. It uses the Supabase publishable key only, password authentication, a self-membership role check, sign-out, password reset request, and read-only dashboard totals.
- The owner membership self-read RLS policy is live and its migration is committed.
- Newsletter subscriber and campaign features remain deferred to the separate later phase.

## Immediate next actions
1. Complete security review and test the admin sign-in with the founder's account. Do not ask the founder to share their password.
2. Build the admin books workflow: browse, create, edit, approve/reject, assign collections, publish/unpublish, archive, and soft-delete with audit events.
3. Build author and submission review workflows with secure intake and spam controls.
4. Build admin-created post CRUD, draft/publish/unpublish/archive, preserving `origin` distinctions.
5. Import the curated catalogue only after field mapping, missing descriptions, source metadata, and cover-rights statuses are reviewed.
6. Integrate public catalogue reads with Supabase after RLS tests pass.
7. Complete anon/authenticated/owner/admin/editor RLS tests and resolve performance/security warnings before production.
8. Configure Firebase Hosting only after the founder reviews the working admin and public site. No deploy or merge without approval.

## Security notes
- Never put Supabase secret/service-role keys in browser code.
- The current admin page is a development implementation, not yet deployed or production-ready.
- Supabase security advisor currently warns that Auth OTP expiry is longer than one hour and leaked-password protection is disabled. Review and enable appropriate protections before production.
- Keep subscriber/newsletter functionality out of this phase.
