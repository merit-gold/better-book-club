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


## Founder review update — 2026-11-30

The founder has checked the public-facing design, core author submission experience, reader/contact forms, admin layout, Turnstile production hostname, and privacy wording. The remaining work should focus on the unchecked lifecycle, email, newsletter, security, and final browser QA items rather than repeating those reviews.

### Immediate catalogue fix

- The founder reports that publishing remains unpublished after confirmation and archived books do not offer an Unarchive action.
- Diagnosis: live `publish-book-cover` requests return HTTP 403. The founder is correctly registered as an owner, but the server-side `service_role` lacks SELECT on `public.admin_members` and SELECT/UPDATE on `public.books`.
- A least-privilege SQL migration is committed on this branch at `supabase/migrations/20261130113000_grant_book_cover_publishing_privileges.sql`. It has not been applied to the live Supabase project. Obtain explicit approval before applying it.
- The admin JS now renders Unarchive for archived books and verifies database status after lifecycle changes. Pull this branch to review the UI update.
- After the migration is approved and applied, retest publish, unpublish, archive, unarchive, soft-delete and restore with a safe test book. Never use real catalogue content as disposable test data.
- Keep the real `Wura Ati Fadaka` submission and cover intact. Its imported private cover and rights note were present in the latest read-only inspection; do not change or publish it without the founder's explicit instruction.

### Work remaining after the lifecycle fix

1. Verify all catalogue lifecycle actions end-to-end.
2. Finish author/admin/anonymous session checks and author dashboard access controls.
3. Decide and configure the transactional email sender, then implement and test author invitations.
4. Host the site for controlled external testing after production hostname, redirects, security and deployment checks are ready.
5. Build newsletter subscriber signup, confirmation, unsubscribe, admin campaign editor and delivery tracking.

- Newsletter remains the main feature area not yet implemented. It is not a prerequisite for controlled website testing.
- No live database grants, book records, submissions, covers, or storage objects were changed during the 2026-11-30 diagnosis.


## Founder clarification — Archive means Past Features (2026-11-30)

- `Past Features` is the public-facing archive, not a hidden/deactivated state.
- Archive keeps `publication_status='published'`, sets `archived_at`, adds the book to `past-features`, and removes it from `featured`. Other collection assignments are preserved.
- Unpublish is separate: it sets the book to `unpublished`, removes its `past-features` assignment, and makes it disappear from public collections and its public detail page.
- Unarchive removes the `past-features` assignment and clears `archived_at`, leaving the book published. Admin can assign it to an active collection afterward.
- The admin status/filter now uses `archived_at` and labels archived books `Archived · Public`.
- Next: founder tests Archive → confirms the book appears in Past Features and no longer in Featured; then Unarchive and Unpublish separately. Once confirmed, proceed to author invitation + author dashboard implementation, starting with a verified email sender and keeping invitation sends disabled until explicitly approved.


## Author invitation workflow — 2026-11-30

1. Review the deployed invitation workflow in the local Hosting Emulator. Current Supabase function versions: `submit-book` v10, `invite-author` v6, `claim-author-account` v2.
2. Keep `AUTHOR_INVITATIONS_ENABLED` disabled until a controlled test is approved and delivered successfully.
3. Run a founder-controlled test using a personal test email: submit with the invitation checkbox checked, verify the email link, set a password, confirm account claim, and verify only the linked author can see the dashboard.
4. Repeat submission with the checkbox unchecked and verify the submission saves without creating/sending an invitation.
5. Test failure handling and admin retry using a failed test invitation; do not use a real author's email without explicit approval.
6. Verify an admin-only account can sign in on the author portal but is denied the author dashboard unless explicitly linked to an author profile.
7. After the controlled test passes, obtain founder approval before enabling invitations for public submissions.

### Controlled invitation test setup

- In Supabase Edge Function Secrets, set `AUTHOR_INVITATIONS_TEST_MODE=true` and `AUTHOR_INVITATION_TEST_EMAIL` to one personal test inbox. Do not set `AUTHOR_INVITATIONS_ENABLED=true` yet.
- In Supabase Authentication → URL Configuration, allow the exact author portal redirect for the environment being tested (local emulator: `http://127.0.0.1:5000/pages/author-portal.html`; Firebase Hosting: `https://better-book-club.web.app/pages/author-portal.html`, if that is the actual hosting hostname).
- Submit one clearly labelled test book with the invitation checkbox checked and the allowlisted test email. Then test the email link, password setup, account claim and dashboard access. A second test with the checkbox unchecked should save without sending an email.
- Only after successful delivery and founder approval should the global invitation flag be enabled.


## Author onboarding bug fixes — 2026-11-30

The Task 003 branch now contains a dedicated invitation setup flow, a separate password recovery flow, password confirmation, a fixed invited email field, an author-name default, and a sign-in step after either action. The submission form now has a success card with different instructions depending on whether the author requested an account. Account consent is optional in the branch's Edge Function validation.

The admin resend path now uses a one-time magic link for an already invited account instead of the previous signup-resend call. The response copy is explicit that Supabase accepting the request does not prove inbox delivery. Email copy is documented in `docs/AUTHOR_EMAIL_TEMPLATES.md`.

**Next steps:**
1. Founder pulls the Task 003 branch and tests the static pages locally.
2. Update Supabase Authentication → Email Templates (Invite User, Magic Link, Reset Password) using `docs/AUTHOR_EMAIL_TEMPLATES.md`.
3. Approve deployment of the updated `submit-book` and `invite-author` Edge Functions before testing optional consent and resend against live Supabase. Do not enable global invitations; keep the test allowlist active.
4. Test invitation acceptance, wrong/mismatched password confirmation, account claim, sign-in, forgot password, and reset confirmation.
5. Test resend from both the submission review panel and author list; check inbox, spam/junk, and Supabase Auth logs. Treat the Auth API response as request acceptance, not delivery confirmation.
6. Do not merge to main or deploy Firebase Hosting without separate explicit approval.


### Email-link safety and rate-limit note

- Supabase Auth logs show repeated one-time-token-not-found errors for verification links and a password-recovery request rate-limited with HTTP 429 (a new email was requested before the 60-second interval elapsed).
- The branch now includes a non-redirecting email verification gate with a Continue button and copyable raw verification URL. This is intended to prevent email preview/scanning from consuming the one-time token before the author clicks it.
- Update the hosted Invite User, Magic Link, and Reset Password templates using `docs/AUTHOR_EMAIL_TEMPLATES.md`. The links must use `{{ .RedirectTo }}#confirmation_url={{ .ConfirmationURL }}` and must not link directly to `{{ .ConfirmationURL }}`.
- For repeated reset tests, wait at least 60 seconds between requests; do not keep clicking/requesting links because one-time links expire or can be consumed once.


## Author onboarding deployment complete — 2026-11-30

- Deployed `submit-book` v14 (JWT verification off, as before) and `invite-author` v10 (JWT verification on, as before) to the active Supabase project. Supabase function listing verified both versions are ACTIVE.
- Global invitations remain disabled; only the configured test email should be eligible while test mode is enabled.
- The frontend flow (secure email-link gate, invite password creation, recovery form, and submission success card) is branch-only. To test it end to end, pull the Task 003 branch and deploy Firebase Hosting only after separate founder approval.
- Update hosted Supabase Auth Invite User, Magic Link, and Reset Password templates using `docs/AUTHOR_EMAIL_TEMPLATES.md` before sending fresh test links.
- Then perform one controlled test submission to the allowlisted test email, verify invite acceptance and password confirmation, test reset-password, and retry from both admin entry points. Do not create repeated submissions or send repeated Auth emails; wait at least 60 seconds between requests.


## Latest founder decision — mandatory author account consent (2026-11-30)

The author-account checkbox is now compulsory. The submission form, browser handler, and Edge Function source require explicit consent. Every accepted submission records the consent timestamp and enters the invitation workflow; if the email request fails, the book submission remains saved and an administrator can retry or reinvite the author. The old unchecked/no-account path is removed.

**Current deployment boundary:** the changes are committed on `task-003/immersive-homepage-redesign` only. The updated `submit-book` Edge Function is not deployed yet (hosted version remains v14), and the Firebase frontend is not deployed. Do not test the new mandatory-consent flow against the hosted site until both deployment steps are separately approved and completed.

### What the Supabase email-template step means

The three email templates are the actual messages Supabase Auth sends for:
1. **Invite User** — the first author-account invitation.
2. **Magic Link** — the fresh one-time link sent when an admin retries an invitation.
3. **Reset Password** — the password-recovery email.

They are edited manually in the Supabase Dashboard under **Authentication → Email Templates**. For each template, open it, replace its subject and message body with the matching subject and HTML from `docs/AUTHOR_EMAIL_TEMPLATES.md`, then save. This is separate from updating website code: committing the document to GitHub does not change the live email messages. Keep the `{{ .RedirectTo }}#confirmation_url={{ .ConfirmationURL }}` link format exactly as documented.


## Next: test author Account Settings email change (2026-11-30)

1. Review the new Account Settings section in `pages/author-portal.html` and `assets/js/author-portal.js`.
2. Add the fourth **Change Email Address** template from `docs/AUTHOR_EMAIL_TEMPLATES.md` in Supabase Dashboard → Authentication → Email Templates. Preserve `{{ .RedirectTo }}#confirmation_url={{ .ConfirmationURL }}`.
3. Review and approve migration `20261130170000_sync_author_email_after_auth_change.sql` before applying it to Supabase. It syncs the linked author profile email only after Auth confirms the change.
4. Pull the Task 003 branch and test the UI locally. Do not test the live email-change flow until the migration is applied and the Firebase frontend is explicitly approved and deployed.
5. Use only the approved test inbox. Confirm both old/new inbox steps if Supabase Secure email change requires them, then verify sign-in with the new email and that all prior submissions remain visible.
6. Keep global author invitations disabled. No merge to `main`, production deployment, or general invitation enablement without explicit founder approval.


### Account Settings migration — live database complete (2026-11-30)

- [x] Founder approved the migration.
- [x] Applied `sync_author_email_after_auth_change` to the live Supabase project.
- [x] Verified the Auth email-update trigger and author self-update guard.
- [x] Ran a rollback-only integration test confirming Auth email changes synchronize to the linked author profile; confirmed no test Auth user remained.
- [ ] Pull the latest Task 003 branch and test the Account Settings UI locally.
- [ ] After separate explicit approval, deploy the Firebase frontend and test the real email confirmation flow using only the approved test inbox.
- [ ] Keep public invitations disabled until the separate end-to-end invitation tests pass and founder approves opening them.


### Author submission email/session mismatch — 2026-11-30
- [x] Corrected the submission frontend to attach a signed-in session only when its verified email matches the email entered in the submission form.
- [ ] Deploy the updated Firebase Hosting frontend after founder approval, then verify a different email can submit through the invitation flow and an existing linked author email still requires sign-in.
- No test submissions or invitation emails were created during this investigation.
