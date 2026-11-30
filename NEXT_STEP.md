# Better Book Club — Next Step

## Current state

- Active branch: `task-003/immersive-homepage-redesign`. Do not merge to `main` without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting frontend. The Firebase Hosting Emulator runs locally at `http://127.0.0.1:5000`; no public deployment is authorized.
- Admin workspace supports books, authors, submissions, reader applications, contact messages, and admin-authored journal posts.
- The public catalogue combines the curated JSON baseline with approved, published, non-deleted Supabase records; live records override matching static entries.
- Part A author submission core flow is confirmed by the founder's real pending submission and private cover persistence. Invitations remain deliberately deferred; browser/session and edge-case QA remain open.
- Reader-interest and contact forms, Turnstile-backed Edge Function validation, private storage tables, and admin inboxes are implemented. Local browser end-to-end tests remain pending.
- Contact page includes a direct Discord profile link for private messaging; no server/invite link is used.
- Task 003 website corrections are implemented on the branch: homepage collection shelves, Explore previews, standalone collection pages with Load more, shared confirmation dialog, and Club Journal Unsplash hero.
- Static local-reference/accessibility checks have passed; JavaScript scan found no native alert(), confirm(), or prompt() calls. Visual/browser QA remains outstanding.
- Newsletter is approved and queued, not started.
- No merge to `main` or Firebase public deployment has occurred.

## Immediate next actions

1. Pull the latest Task 003 branch and run the Firebase Hosting Emulator locally.
2. Review the restored collection hero images and verify that archived/deleted/unpublished books no longer appear in the homepage, Explore previews, standalone collections, or direct book-detail URLs.
3. In the admin book editor, inspect any previously approved submission with a missing book cover. Clicking Publish on a book with missing requirements now opens the editor and explains what is missing. The new **Import original author-submitted cover** control is optional and performs a deliberate copy into the book's private review bucket; it does not publish the cover. For `Wura Ati Fadaka`, do not use it unless the founder wants that original submitted cover attached to the existing converted book. Cover rights status and a private evidence note must still be recorded before publication.
4. Test the admin book lifecycle using a safe, founder-approved test record: approve, publish, unpublish, archive, soft-delete, restore, and verify public visibility after each action. Do not alter real catalogue records or submissions as test data.
5. Test a future author submission approval and confirm its uploaded cover is copied into the book's private review bucket. Do not create a new live submission without the founder's approval.
6. Test the shared admin confirmation dialog for keyboard focus, Escape cancellation, cancel/confirm outcomes, and destructive book/submission/post actions.
7. Complete local browser tests for reader-interest and general-contact forms; verify records appear in the admin inboxes without creating unnecessary test data.
8. Finish Part A anonymous/admin/author session and validation/failure-path checks when safe test identities are available. Keep invitations disabled.
9. Complete desktop/mobile visual review of all public pages and admin, including responsive navigation, images, forms, focus states, and layout overflow.
10. Reconcile any new audit findings in `PROJECT_EXECUTION_CHECKLIST.md`, then request founder review before any production deployment or merge.

## Deferred work and safety

- Newsletter subscriber/campaign implementation remains queued.
- Author invitation email remains deferred until a verified sender and delivery route are configured.
- Do not publish imported books until cover rights and internal evidence are cleared.
- Do not send emails, publish posts, deploy Firebase Hosting, merge to `main`, or alter real production records without explicit founder approval.
- Never expose Supabase service-role keys or other secrets in browser code or source control.
