# Better Book Club — Next Step

## Current state
- Active branch: `task-003/immersive-homepage-redesign`. Do not merge to `main` without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting for the static frontend. No paid plan or hosting deployment is authorized.
- Supabase core schema and book workflow/audit migration are applied to the development project.
- Founder Auth user is confirmed and assigned the `owner` role in `public.admin_members`.
- Founder has successfully tested the admin sign-in and accessed the workspace.
- Admin workspace: `admin/index.html`; browser uses the Supabase publishable key only.
- Book manager supports create/edit, search/filter, collection assignment, approve/reject, publish/unpublish, archive, soft-delete and restore. Database safeguards require approval and verified cover rights before publication; book and collection changes are audit logged.
- The founder adjusted OTP expiry. Leaked-password protection remains unavailable on the current plan and is a documented plan limitation.
- Newsletter subscriber and campaign features remain deferred to the separate later phase.

## Immediate next actions
1. Continue admin operations with author records and external book-submission review.
2. Build admin-authored post creation/editing, draft/publish/unpublish/archive and soft-delete, keeping origin distinct from external submissions.
3. Add robust audit history views and verify role-based permissions for owner/admin/editor.
4. Import the curated starter catalogue only after completing the six missing descriptions, source metadata review and cover-rights clearance.
5. Connect public catalogue reads to Supabase only after anonymous/authenticated/admin RLS tests and browser QA.
6. Configure Firebase Hosting after founder review. No production deploy or merge without approval.

## Security and scope
- Never put Supabase secret/service-role keys in browser code.
- Do not collect newsletter subscribers or implement newsletter delivery in this phase.
- The admin workspace is a development implementation; it is not yet deployed.
