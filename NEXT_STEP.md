# Better Book Club — Next Step

## Current state

- Active branch: `task-003/immersive-homepage-redesign`. Do not merge to `main` without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting frontend. The Firebase Hosting Emulator runs locally at `http://127.0.0.1:5000`; no public deployment is authorized.
- Admin workspace supports books, authors, submissions, reader applications, contact messages, and admin-authored journal posts.
- The public catalogue treats approved, published, non-deleted Supabase records as authoritative. Static JSON is used only when no Supabase client is configured.
- Part A author submission core flow is confirmed by the founder's real pending submission and private cover persistence. Invitations remain deliberately deferred; browser/session and edge-case QA remain open.
- Reader-interest and contact forms, Turnstile-backed Edge Function validation, private storage tables, and admin inboxes are implemented. Local browser end-to-end tests remain pending.
- Contact page includes a direct Discord profile link for private messaging; no server/invite link is used.
- Task 003 website corrections are implemented on the branch: homepage collection shelves, Explore previews, standalone collection pages with Load more, shared confirmation dialog, and Club Journal Unsplash hero.
- Static local-reference/accessibility checks have passed; JavaScript scan found no native alert(), confirm(), or prompt() calls. Visual/browser QA remains outstanding.
- Newsletter is approved and queued, not started.
- No merge to `main` or Firebase public deployment has occurred.

## Immediate next actions

1. Pull the latest Task 003 branch and run the Firebase Hosting Emulator locally.
2. Browser-test the homepage and all five collection routes: verify the exact 5 Featured / 4 Worth Discovering homepage counts, five-card Explore previews, newest collection additions appearing first, and Load more behaviour.
3. Test the shared admin confirmation dialog for keyboard focus, Escape cancellation, cancel/confirm outcomes, and destructive book/submission/post actions.
4. Test the Discord profile link and confirm whether Discord privacy settings allow incoming DMs.
5. Complete local browser tests for reader-interest and general-contact forms; verify records appear in the admin inboxes without creating unnecessary test data.
6. Finish Part A anonymous/admin/author session and validation/failure-path checks when safe test identities are available. Keep invitations disabled.
7. Complete desktop/mobile visual review of all public pages and admin, including responsive navigation, images, forms, focus states, and layout overflow.
8. Reconcile any new audit findings in `PROJECT_EXECUTION_CHECKLIST.md`, then request founder review before any production deployment or merge.

## Deferred work and safety

- Newsletter subscriber/campaign implementation remains queued.
- Author invitation email remains deferred until a verified sender and delivery route are configured.
- Do not publish imported books until cover rights and internal evidence are cleared.
- Do not send emails, publish posts, deploy Firebase Hosting, merge to `main`, or alter real production records without explicit founder approval.
- Never expose Supabase service-role keys or other secrets in browser code or source control.
