# Better Book Club — Next Step

## Current state
- Active branch: `task-003/immersive-homepage-redesign`. Do not merge to `main` without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting for the static frontend. No paid plan or hosting deployment is authorized.
- Supabase core schema and admin workflow migrations are applied to the development project.
- Founder Auth user is confirmed as BBC `owner`; founder has successfully tested the sign-in and admin page.
- Admin workspace: `admin/index.html`; uses the Supabase publishable key only.
- Book manager: create/edit, search/filter, collection assignment, approve/reject, publish/unpublish, archive, soft-delete and restore.
- Author manager: create/edit author profiles.
- Submission review: search/filter, mark in review, approve into a canonical unpublished book with selected collections, reject, and save private admin notes.
- Post manager: create/edit admin-authored drafts, publish/unpublish, archive, soft-delete and restore. Content origin remains distinct from external submissions.
- Database audit triggers cover books, collection assignment, submissions, authors and posts. Publication requires approval and cleared cover rights.
- Founder adjusted OTP expiry. Leaked-password protection remains unavailable on the current plan; latest Supabase security advisor reports only that known limitation.
- Newsletter subscribers/campaigns remain deferred to the separate later phase.

## Immediate next actions
1. Add a searchable audit-history view and complete role-specific permission tests.
2. Run end-to-end browser tests for books, submissions, authors and posts using the founder's admin login.
3. Complete curated catalogue data cleanup: six missing descriptions, source metadata, edition checks and cover-rights clearance before import.
4. Integrate the public catalogue with Supabase and verify anonymous users see only approved, published, non-deleted books.
5. Configure Firebase Hosting only after founder review. No production deploy or merge without approval.

## Security and scope
- Never put Supabase secret/service-role keys in browser code.
- Do not collect newsletter subscribers or implement newsletter delivery in this phase.
- The admin workspace is still a development implementation and is not deployed.
