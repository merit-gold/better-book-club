# Better Book Club — Project Execution Checklist

**Working branch:** `task-003/immersive-homepage-redesign`  
**Working rule:** ChatGPT coordinates and implements directly. Do not hand work to Claude. Keep changes scoped, inspect before editing, test before marking complete, and do not merge this branch into `main` without explicit approval.

This checklist records the founder-approved remaining work. It is a living execution record, not a claim that no other issues will be found; the full-site audit may add smaller fixes. Historical dated progress notes below preserve earlier states; the current Part A section and the latest Founder verification update supersede older conflicting notes.

## 2026-11-30 — Admin-to-public catalogue audit

### Confirmed root causes
- The public catalogue merged static `data/books.json` entries with currently published Supabase rows. When a matching live row became unpublished, archived, or soft-deleted, it disappeared from the live query but the stale JSON entry remained and was displayed again. All 13 curated JSON slugs currently have matching database records, so connected public pages can safely treat the RLS-filtered live catalogue as authoritative.
- The collection hero CSS contained only a dark gradient and no background image URL.
- The submission approval RPC created the book record but did not transfer the submitted cover object path from `book_submissions` into the new book's private cover storage. The approved `Wura Ati Fadaka` book record has neither a private book-cover path nor a public cover URL, although its original private cover remains attached to the original submission. The publication guard also requires a recorded rights note and a ready public cover; upload alone is not proof of rights.
- The admin publish handler therefore stops before invoking the cover-publishing Edge Function when the converted book has no cover attached. The database publication guard correctly prevents publishing without rights evidence and a public cover.

### Implemented on Task 003 branch — browser verification still required
- [x] Make the live RLS-filtered Supabase catalogue authoritative whenever the public Supabase client is available; static JSON is now used only when no Supabase client exists. A missing/unpublished live book no longer falls back to a stale static copy, including on book detail pages.
- [x] Restore a photographic collection hero background.
- [x] Transfer an author-submitted cover from the private submission bucket into the book's private review bucket after a successful submission approval. The original submission file is retained.
- [x] Add an admin recovery action for already-approved converted submissions whose original cover was not attached to the book record.
- [x] Make book updates verify that a row was actually returned; guide Publish clicks into the editor when approval, cover rights evidence, a cover, or a collection assignment is missing.
- [x] Add an explicit Unpublished filter to the admin catalogue and automatically return a published book to unpublished / rights-unverified state when its cover is replaced.
- [ ] Verify the public pages hide the currently archived and deleted catalogue records and retain only published/approved/non-deleted records.
- [ ] Use the admin recovery action only when the founder chooses to attach the original submission cover to an existing converted book; do not alter the real submission automatically.
- [ ] Complete browser tests for approval, cover transfer, rights evidence, publication, unpublication, archiving, deletion, restoration, and collection visibility.

**Data safety:** no database records, submissions, covers, storage objects, or deployed Edge Functions were modified during this audit. The existing real `Wura Ati Fadaka` submission and its private cover were left untouched.

## A. Author submissions and author accounts — CORE FLOW WORKING; REGRESSION QA OPEN

Goal: securely receive book submissions, require consent to create a free author account, and let authors follow their submissions without implying acceptance or publication.

- [x] Public submission form includes required author/book fields, cover validation, Turnstile, honeypot and server-side validation.
- [x] The author-account invitation checkbox is compulsory in the HTML form.
- [x] Deployed `submit-book` v19 rejects requests without account consent and records the consent timestamp.
- [x] Submission and cover are saved before an invitation request; a failed email request does not discard the submission.
- [x] Live Supabase function inventory confirms `submit-book` v19, `invite-author` v13 and `claim-author-account` v5 are ACTIVE.
- [x] Founder confirms invitation acceptance, password creation, password reset and sign-in work.
- [x] Founder approved public invitations for all eligible authors; source restriction removal is complete, pending deployment and live verification.
- [ ] Browser-test the required checkbox by attempting an unchecked submission and confirming it is blocked; test a valid submission with the approved test inbox.
- [ ] Test admin resend from both the submission review panel and author list; verify inbox receipt and rate-limit handling.
- [ ] Test author dashboard row isolation, admin-only account denial, sign-out and expired-session handling.
- [ ] Test existing linked author, different signed-in email, duplicate author profile and submission failure scenarios.
- [ ] Test Account Settings email change separately; its fourth Auth email template has not yet been verified.
- [ ] Finish catalogue lifecycle, public intake inbox, desktop/mobile and accessibility regression tests.

**Current status:** the core invitation/password/sign-in journey is working. Do not treat the wider invitation rollout, all session-security cases, or Account Settings email change as complete.

## B. Reader interest — IMPLEMENTED; BROWSER TEST PENDING

- [x] Review the reader programme policy and existing page copy. Programmes remain planned, not open; the public form is therefore an expression of interest, not a formal application or acceptance.
- [x] Add a reader-interest form for Founding Readers, beta reading and ARC interest without promising eligibility, selection, books or rewards.
- [x] Create `reader_applications` with validation constraints, timestamps, status, consent and admin notes; enable RLS and restrict reads/updates to admins.
- [x] Add server-side field validation, Cloudflare Turnstile verification, honeypot handling, duplicate-window suppression, consent and success/error feedback.
- [x] Add the admin inbox with search, detail view and status management.
- [ ] Run the form from the local browser and confirm a real submission appears in the admin inbox.

## C. General contact — IMPLEMENTED; BROWSER TEST PENDING

- [x] Replace the placeholder contact notice with a working general contact form and private `contact_messages` storage.
- [x] Add topic/subject/message validation, email checks, Turnstile verification, honeypot handling, per-email rate limiting, consent, and success/error feedback.
- [x] Add the admin inbox with search, message detail view and status management.
- [x] Keep email notifications disabled; no verified delivery route or recipient has been configured.
- [x] Confirm anonymous roles have no table privileges, non-admin authenticated identities see no rows, and admin identities have read/update privileges.
- [ ] Run the form from the local browser and confirm a real message appears in the admin inbox.

## D. Website corrections — IMPLEMENTED; BROWSER REVIEW PENDING

- [x] Replace the Discord community-invite placeholder with a direct private-message profile link for the founder; remove unused invite configuration scripts.
- [x] Homepage Featured shelf renders a maximum of five collection members, newest collection assignments first when live assignment timestamps are available.
- [x] Homepage Worth Discovering shelf renders a maximum of four collection members using the same newest-first collection logic.
- [x] Explore page limits every collection preview to five cards and adds a matching “See more” link.
- [x] Explore collection navigation routes to dedicated collection catalogue pages rather than in-page anchors.
- [x] Add a reusable standalone collection page for all five catalogue collections, with twelve books per initial batch and a Load more control.
- [x] Replace native JavaScript confirmation prompts in admin book, submission, and journal actions with a shared accessible confirmation dialog.
- [x] Static scan of repository JavaScript found no remaining native alert(), confirm(), or prompt() calls.
- [ ] Browser-test all collection routes, newest-first ordering after adding a book to a collection, Load more, and empty states.
- [ ] Browser-test the confirmation dialog with mouse, keyboard, Escape, focus behaviour, and destructive actions.
- [x] Redesign the admin landing/workspace layout: compact photographic masthead, image retained as a secondary visual, centered sign-in card, and full-width responsive dashboard rather than a fixed left/right split.
- [ ] Review the redesigned admin layout in the browser at desktop, tablet, and mobile widths.
- [ ] Verify Discord profile opens correctly while signed out and signed in; actual DM availability depends on Discord privacy settings.
- [ ] Review responsive layouts and image loading in desktop and mobile browsers.

## E. Newsletter — APPROVED, QUEUED

- [ ] Add functional signup form(s) to the agreed website locations.
- [ ] Create subscriber storage in Supabase with consent, status, source, timestamps, and unsubscribe/suppression handling.
- [ ] Add bot protection, duplicate handling, and confirmation/double-opt-in flow.
- [ ] Integrate email delivery through a configured provider.
- [ ] Implement admin campaign drafts, editing, preview, eligible-audience review, final send confirmation, and delivery records.
- [ ] Ensure book approval or newsletter inclusion never triggers an automatic send.
- [ ] Test signup, confirmation, unsubscribe, suppression, campaign preview, and controlled sending.

## F. Club Journal hero image — IMPLEMENTED; BROWSER REVIEW PENDING

- [x] Select a free-to-use Unsplash editorial photograph of a vintage writing desk and open journal (Magic Fan; photo page linked from the hero for credit).
- [x] Add it to the full-width hero treatment with responsive crop and layered contrast shading to match the site's other photographic heroes.
- [ ] Verify image loading, text contrast, and desktop/mobile crop in the local browser.

## G. Full-site audit and project documentation — IN PROGRESS

- [ ] Reconcile stale/conflicting project documentation with the founder-approved Firebase + Supabase architecture and current workflow.
- [x] Update AI_WORKFLOW.md and AI_HANDOFF_PROMPT.md to reflect direct ChatGPT implementation (no Claude handoff).
- [x] Run a static audit across all HTML pages: local href/src targets resolve, in-page anchors exist, buttons declare type, images include alt text, external new-tab links include rel, and every page has an h1.
- [x] Scan all repository JavaScript files for native alert(), confirm(), and prompt() calls; none remain.
- [ ] Complete visual/browser audit of public pages and admin at desktop and mobile widths, including image loading, form states, keyboard interaction, and responsive overflow.
- [ ] Record any newly discovered work here before expanding scope.
- [ ] Run a final regression check before any production deployment.

## Constraints and decisions

- Hosting remains Firebase Hosting; the site currently uses a Firebase-provided `web.app` address.
- Backend/database/auth/storage remain on the existing Supabase Free project.
- Do not ask the founder to buy a custom domain as a prerequisite to continuing.
- Resend is the preferred email provider if its sender-domain requirements can be met; never claim delivery is configured until verified.
- Never commit service-role keys, SMTP passwords, Turnstile secrets, or other credentials.
- Book submissions remain free and pending editorial review; no submission guarantees acceptance or publication.
- Keep working on the Task 003 branch. Do not merge to `main` without explicit approval.


## Latest A progress — 2026-11-29

- Added this execution checklist to the Task 003 branch.
- Refactored `supabase/functions/submit-book/index.ts` so a new author's cover and submission are persisted before the account invitation is attempted. Invitation failure no longer falsely reports that the submission itself failed.
- Added server-side image signature checks and stricter CAPTCHA hostname validation.
- Confirmed the cover bucket is private and limited to 5 MB JPEG/PNG/WebP.
- Confirmed RLS permits administrators to manage submissions and authors to read only their own profile/submissions; no public read/write policy was found for these private records.
- At the time of this historical note, the Edge Function had not been deployed. See the later deployment update below.


## Local development clarification — 2026-11-29

- The founder's terminal output shows only the Firebase Hosting Emulator at `http://127.0.0.1:5000`. This is local-only and does not establish that Firebase Hosting has been deployed publicly.
- Keep the site local during development. Do not assume or invent the eventual `web.app` URL; obtain it from Firebase Hosting when the founder is ready to publish.
- Updated the submission page to clear expired/errored Turnstile tokens instead of reusing stale tokens.
- Google documents Gmail SMTP as `smtp.gmail.com` on port 587 with STARTTLS; an App Password requires 2-Step Verification to be enabled. Use only a dedicated, low-volume transactional sender and keep the app password private.
- Cloudflare publishes test Turnstile keys that work on localhost. The current server-side hostname equality check must be adapted for Cloudflare's documented test response hostname before the local end-to-end test; production must retain strict hostname validation.


- The local form now uses Cloudflare's documented Turnstile test sitekey and clears expired/error tokens. The Edge Function's development-only hostname exception is restricted to localhost and requires `TURNSTILE_TEST_MODE=true`. Production hostname validation remains strict.
- This test key is not suitable for a public launch; replace it with the real Cloudflare widget sitekey before publishing.


## A progress update — 2026-11-29 (email deferred)

- The founder has paused Gmail setup after Google required verification through another device. Do not ask them to repeat account creation or 2-Step Verification now.
- Transactional author-invitation email is explicitly deferred and does not block local testing of form validation, Turnstile, private cover storage, submission persistence, or admin review.
- Live Supabase project rechecked: status ACTIVE_HEALTHY; `book_submissions` exists with RLS enabled and currently has zero rows.
- Live Edge Function inventory rechecked: only `publish-book-cover` is deployed; `submit-book` is not deployed yet.
- Admin UI already includes submission listing, private signed cover preview, status updates, rejection, and approval into an unpublished book record. Admin and author RLS policies were inspected.
- Local test prerequisites still require setting the function's local `SITE_URL` and Cloudflare's published Turnstile test secret in Supabase Edge Function Secrets, then deploying `submit-book` with JWT gateway verification disabled because the function validates Turnstile and any optional author session itself.
- No test submission, author account, invitation, or email has been created/sent.


## Security correction — local Turnstile testing

- Cloudflare's published test secret always passes validation. It must never be configured on the connected live Supabase project or used by a publicly reachable submission function.
- The current form contains Cloudflare's public test sitekey for local development. The live Edge Function remains undeployed. Do not deploy it with the test secret.
- Safest route for local end-to-end testing is an isolated Supabase local stack (or a separate non-production project) using the test key pair. The existing Firebase Hosting Emulator can remain at `http://127.0.0.1:5000`; local frontend configuration must point to the isolated Supabase services during testing.
- Before production, replace the test sitekey with a real Turnstile sitekey and configure its matching secret in the live Supabase project. Then verify the exact production hostname and Auth redirect URL.


## A progress update — 2026-11-29 (invitation deferral and security hardening)

- Added an explicit `AUTHOR_INVITATIONS_ENABLED` gate to `submit-book`. Unless set to `true`, a new author's submission is saved normally and the function returns a truthful success response stating that invitations are paused; no Auth invitation is attempted.
- Updated the author submission consent and page footnote to explain that author invitations are temporarily paused and that a submission can still be received for editorial review.
- Updated optional signed-in user-key resolution to support Supabase's injected `SUPABASE_PUBLISHABLE_KEYS` JSON dictionary in addition to legacy environment variable names.
- Reconfirmed that Cloudflare's always-pass test secret must never be put in the connected live Supabase project. The real Turnstile widget/key pair is a required prerequisite for safe live-backend testing.
- The code changes above are committed to the Task 003 branch. The live function remains undeployed; no test submission has been created.


## A progress update — 2026-11-29 (Edge Function deployed)

- Deployed `submit-book` to the connected Supabase project as version 2. It is ACTIVE and has `verify_jwt=false`; the function itself validates Turnstile and validates any optional signed-in user token before using it.
- Deployment is intentionally fail-closed until the project secrets/origin are configured. It will return a configuration error rather than accept a submission while required settings are absent.
- Added support for both legacy Supabase service-role/anon environment variables and the current injected `SUPABASE_SECRET_KEYS` / `SUPABASE_PUBLISHABLE_KEYS` dictionaries.
- Added an explicit invitation pause: unless `AUTHOR_INVITATIONS_ENABLED=true`, a new submission is saved and returned as pending while no invitation email is attempted. This is the expected current mode.
- Updated the public form's consent and footnote so it no longer promises an immediate invitation.
- Remaining blocker before end-to-end tests: create a real Cloudflare Turnstile widget, replace the public test sitekey in the form with its real sitekey, and set the matching secret plus `SITE_URL=http://127.0.0.1:5000` in Supabase Edge Function Secrets. Do not use the Cloudflare always-pass test secret on the live Supabase project. Set `TURNSTILE_TEST_MODE` to false/unset. Later, before public deployment, change `SITE_URL` to the verified Firebase Hosting origin and add that hostname to the Turnstile widget.
- No author submissions or test records have been created. The live `book_submissions` table remains untouched by this deployment.


## A progress update — 2026-11-29 (real Turnstile confirmed; end-to-end test authorized)

- Founder confirms the real Cloudflare Turnstile widget now completes successfully in the local form.
- Real public Sitekey is committed in `pages/submit-book.html` (commit `509e24cb6caede0a765cd2033b2c58a00cc85132`); founder confirms the matching private key is stored as `TURNSTILE_SECRET_KEY` in Supabase Edge Function Secrets.
- Founder confirms `SITE_URL=http://127.0.0.1:5000`.
- Live `submit-book` Edge Function is ACTIVE, version 4, `verify_jwt=false`. Invitations remain gated off.
- Read-only verification confirms `submission-covers` is private, limited to 5 MB JPEG/PNG/WebP; storage policy allows admins to view submitted covers. `book_submissions` and `authors` have RLS enabled; anonymous execution of the approval RPC is denied, and its internal implementation checks admin membership.
- Current live data check: 0 book submissions; 10 pre-existing author records. No test record or cover has been created.
- Founder explicitly authorized one clearly labelled test submission and cleanup after verification.
- The available connected Supabase actions can inspect/deploy functions and query database/logs, but do not provide an Edge Function invocation or browser-control action. Therefore the assistant cannot submit the local browser form remotely. The founder's authorized test still needs to be initiated from the local form; once submitted, backend logs/database/storage/admin review can be verified and the temporary test data cleaned up.
- Do not enable author invitations. Mark Part A's submission/review scope complete after the authorized end-to-end test passes; record invitations as the sole deferred item.


## A live submission verification — 2026-11-29

- The first live attempt returned HTTP 500 because the Supabase `service_role` lacked table privileges on `public.authors` and `public.book_submissions`. Granted the service role SELECT/INSERT/UPDATE/DELETE on those two tables and verified the grants. RLS remains enabled; this did not add anonymous access.
- The founder resubmitted successfully. The deployed `submit-book` function returned HTTP 200 (function version 5).
- Verified live submission: `Wura Ati Fadaka`, status `pending_review`, author linkage and consent timestamp present. The matching cover object exists in the private `submission-covers` bucket. The cover URL remains null as expected for private storage.
- This is a real founder submission, not a disposable QA record. Do not delete or alter it.
- Admin review code, RLS policies, private signed-cover handling, and admin-only approval RPC protections have been inspected. The submission is awaiting editorial review; final visual confirmation in the admin queue and session-based privacy tests remain.
- Author invitations remain disabled and deferred. No invitation was sent. Production Firebase hostname/CORS/Auth redirect setup remains a pre-launch task, not a local Part A blocker.


## A progress update — 2026-11-29 (admin queue visually confirmed)

- Founder confirms the real `Wura Ati Fadaka` submission is visible in the admin review queue.
- The core author-submission path is now confirmed end-to-end: form submission, HTTP 200 response, pending-review database record, private cover object, and admin queue visibility.
- Remaining Part A QA is still tracked above; author invitations remain intentionally deferred and disabled.


## Part C implementation update — 2026-11-29

- Added and applied Supabase migration `20261129155735_public_intake_forms` creating `reader_applications` and `contact_messages`. Both tables have RLS enabled, admin-only policies, and service-role-only intake writes; no anonymous table grants exist.
- Deployed Edge Function `submit-public-intake` version 1 (ACTIVE, `verify_jwt=false`).
- Added and applied `authors_unique_email`: the live authors table now has a unique case-insensitive email index; the previous non-unique index was removed. Updated and redeployed `submit-book` as version 6 to handle concurrent duplicate-author insert conflicts safely. It performs server-side Turnstile validation, origin checks, field validation, honeypot handling, duplicate/rate-limit checks and inserts through the service role.
- Added the reader expression-of-interest form to `pages/readers.html`, the general contact form to `pages/contact.html`, shared client logic in `assets/js/public-intake.js`, and admin inbox UI/logic in `admin/index.html` and `assets/js/admin-inbox.js`.
- Added `pages/privacy.html` and linked the notice from the new forms. The notice transparently states that a fixed retention schedule is not yet set; founder review and retention-period approval are pre-launch requirements.
- Verified database policies and grants: anonymous SELECT is denied for both new tables; a non-admin authenticated identity sees zero rows; an admin identity has SELECT/UPDATE access; service_role has INSERT access.
- JavaScript syntax checks passed for the shared public form script and admin inbox script. Supabase security advisor shows the existing leaked-password-protection warning; no new RLS warning was returned for these tables.
- Browser end-to-end submission, Turnstile interaction on both new forms, and visual admin inbox review remain pending because this environment cannot control the founder's local browser or invoke Edge Functions directly.
- No public Firebase deployment or branch merge was performed.


## Contact page direct channels — 2026-11-29

- Added a founder email card linking to `mailto:allialiyahmeritgold10@gmail.com`.
- Added a Discord community card with a safe configurable invite URL in `assets/js/community-links-config.js`. The Discord join action remains hidden until a valid HTTPS Discord invite is supplied, so visitors never receive a dead placeholder link.
- Added responsive styling and URL host/path validation in `assets/js/community-links.js`.
- Discord invite should be created with **Expire After: Never** and **Max Uses: No limit**. Such a link does not have a scheduled expiry, but a server admin can still revoke it; if revoked, replace the configured URL.
- Founder still needs to provide the actual Discord invite URL. No invite was invented or hard-coded.


## Founder review and catalogue lifecycle diagnosis — 2026-11-30

- Founder completed the consolidated visual review for public pages, author submission, reader/contact intake, admin layout, and privacy/Turnstile items. Treat those checked items as founder-reviewed, while preserving remaining session/privacy regression checks where explicitly listed.
- Founder reports the admin catalogue lifecycle is not passing: publishing leaves a book unpublished after confirmation, and Archive does not change to an Unarchive action.
- Live Supabase logs show repeated HTTP 403 responses from `publish-book-cover` for the founder's authenticated account.
- Read-only database inspection confirms the founder's user ID is present in `public.admin_members` with role `owner`, but `service_role` currently lacks SELECT on `public.admin_members` and lacks SELECT/UPDATE on `public.books`. This explains why the Edge Function's service-role membership lookup returns 403 before cover promotion.
- Added migration `20261130113000_grant_book_cover_publishing_privileges.sql` to grant only `SELECT` on `admin_members` and `SELECT, UPDATE` on `books` to the server-only `service_role`. It has been committed to the Task 003 branch but has NOT been applied to the live project.
- Updated `assets/js/admin-books.js` so archived books show an explicit Unarchive action; unarchiving returns the book to unpublished state. Restore, unpublish, archive, unarchive, and delete now verify the returned database state before reporting success.
- No live database grants, book records, submissions, covers, or storage objects were changed during this diagnosis. The migration must be explicitly approved and applied before publishing can be retested.
- Browser regression checks remain pending after the permission fix is applied. Do not treat publishing/archive lifecycle as complete until tested end-to-end.


## Catalogue archive clarification — 2026-11-30

- Archive and Unpublish are separate actions. **Unpublish** removes a book from all public collections and its public detail page. **Archive** keeps the book published and publicly readable, automatically assigns it to **Past Features**, removes it from the active **Featured** collection, and preserves any other collection assignments. **Unarchive** removes it from Past Features while leaving the book published; an administrator can then assign it to an active collection. The admin visibility filter uses `archived_at`, not `publication_status`. Browser verification of this revised behavior is pending.


## Secure author invitations — current release gate

- [x] Founder approved public author invitations for all eligible authors.
- [x] Remove the single-test-recipient gate from the Task 003 submission and admin invitation Edge Function source.
- [ ] Deploy updated `submit-book` and `invite-author` Edge Functions; do not assume GitHub commits update the live functions.
- [x] Require explicit account-creation consent on every book submission.
- [x] Require a recorded author request or an admin's explicit confirmation before using the admin invitation action.
- [x] Founder confirms invitation acceptance, password setup, password reset and sign-in work.
- [ ] Confirm obsolete invitation test-mode secrets are no longer referenced by deployed code; do not expose secret values.
- [ ] Test the admin resend/retry flow from both admin entry points.
- [ ] Keep general invitation delivery restricted until the founder explicitly approves public rollout.

## Author onboarding and recovery corrections — 2026-11-30

- [x] Separate invitation acceptance and password recovery pages.
- [x] Invitation page verifies the invited session, fixes the invited email/name fields, requires password confirmation, claims the author profile and returns to sign-in.
- [x] Password reset page verifies the recovery session, requires password confirmation and returns to sign-in.
- [x] The submission form and Edge Function enforce mandatory author-account consent.
- [x] Existing-invite retry uses a fresh one-time magic-link request and honest request-accepted messaging.
- [x] Branded Invite User, Magic Link and Reset Password templates are in `supabase/templates/`; the founder confirms the invitation and recovery routes work.
- [ ] Test the Magic Link resend template and both admin resend entry points.

### One-time email-link handling

- [x] Investigated one-time-token errors and Auth email rate limiting from earlier test attempts.
- [x] The current tested Invite User, Magic Link and Reset Password templates use direct `{{ .ConfirmationURL }}` links to the dedicated invitation/reset pages.
- [x] Founder confirms the invitation and reset flows now work with the current templates.
- [ ] Keep the separate Change Email Address callback/template under test; it uses the author portal's fragment-based confirmation gate.

### Author onboarding Edge Function deployment — current live versions

- [x] `submit-book` v19 was previously deployed with mandatory consent enforcement and test-recipient gate. The updated public-invitation source is committed but not yet deployed.
- [x] `invite-author` v13 was previously deployed with admin authentication, consent confirmation and strict test-recipient gate. The updated admin-invitation source is committed but not yet deployed.
- [x] `claim-author-account` v5 deployed and ACTIVE.
- [x] Founder-tested invitation acceptance, password creation, password reset and sign-in.
- [ ] Test admin resend/retry and verify actual inbox receipt.
- [ ] Keep general invitation enablement disabled until the founder approves wider rollout.

### Author account email-change settings — 2026-11-30

- [x] Add current sign-in email and change-email request UI to the author dashboard.
- [x] Use Supabase Auth `updateUser` and redirect back to the author portal for confirmation.
- [x] Preserve secure email-change verification; do not let the browser directly edit `authors.email`.
- [x] Add a protected Auth trigger migration to synchronize `authors.email` after Auth confirms the change.
- [x] Apply and verify the migration in the live database.
- [ ] Add/confirm the fourth **Change Email Address** hosted Auth template.
- [ ] Test Account Settings layout, email-change request, confirmation step(s), new-email sign-in, and preservation of existing submissions.
- [ ] Deploy and test general author invitations against the final hosted Firebase URL before public launch.

### Author email synchronization — live database (2026-11-30)

- [x] Founder approved the live Supabase migration.
- [x] Applied the Auth-to-author email synchronization trigger.
- [x] Verified the live trigger definition and protected author update guard.
- [x] Verified trigger function execution is not granted to anon/authenticated/public.
- [x] Rollback-only integration test passed: a temporary Auth email update synchronized the linked author profile; transaction rollback left zero test Auth users.
- [ ] Founder tests Account Settings UI and real email-change confirmation flow using only the approved test inbox.


## Founder verification update — author onboarding (2026-11-30)

The founder confirms that invitation acceptance, password creation, password reset, and normal sign-in now work. The live Supabase project confirms `submit-book` v19, `invite-author` v13, and `claim-author-account` v5 are ACTIVE.

- [x] Invitation link opens the author account setup flow.
- [x] Author can create a password and complete account activation.
- [x] Password reset flow works.
- [x] Author can sign in after account setup/reset.
- [x] Submission account-consent checkbox is required in HTML.
- [x] Deployed `submit-book` v19 rejects missing account consent and records the consent timestamp.
- [x] The test-recipient restriction was removed from Task 003 source after founder approval; deployed functions must be updated before public launch.
- [ ] Founder verifies unchecked-consent rejection in the browser and tests the valid submission path.
- [ ] Test admin resend/retry from both admin entry points and verify actual inbox receipt.
- [ ] Test author-only dashboard isolation and admin-only account denial.
- [ ] Test Account Settings email change; the fourth Change Email Address template remains unverified.
- [ ] Complete catalogue lifecycle, reader/contact inbox, responsive and accessibility regression tests.
- [ ] Complete public-invitation rollout after deployment and end-to-end tests.

### Live database corrections

- [x] Confirmed the book-cover publishing privilege migration is present in live migration history.
- [x] Verified `service_role` SELECT on `admin_members` and SELECT/UPDATE on `books`.
- [x] Confirmed the author email synchronization migration is present in live migration history.
- [ ] Review Supabase warning: leaked-password protection is disabled.
- [ ] Review duplicate equivalent indexes on `public.books`.
- [ ] Review multiple permissive RLS policy warnings without weakening authorization.


## Founder regression checklist — 2026-12-01

The founder completed the interactive 17-item browser checklist and reports all items passed. This includes invitation acceptance, password creation/reset/sign-in, mandatory account-consent behavior, book submission and duplicate-email testing, author dashboard status, admin invitation/resend with consent confirmation, approve/reject/edit/delete, catalogue destination selection, cover display, reader/contact forms, desktop/mobile review, and basic account access/session privacy. The previously reported `permission denied for table book_submissions` symptom is no longer occurring. The founder believes an admin login in the same browser profile was interfering with author testing. Treat this as resolved unless it recurs; use separate browser profiles when testing admin and author accounts simultaneously because the same browser profile shares the active Supabase Auth session.

Founder-reported completion does not automatically close narrower checks not explicitly established by the 17 items. Still open: resend from both separate admin entry points and actual inbox receipt; admin-only account denial; Account Settings email-change template and full confirmation flow; publish/unpublish/archive/unarchive/soft-delete/restore and public visibility; reader/contact admin-inbox privacy; collection routes and ordering; keyboard/focus/accessibility; Supabase security/performance warnings; newsletter; and deployed Firebase/branch parity. The founder has approved broad invitation delivery; the updated source still requires deployment and end-to-end verification.

## Account Settings email-change follow-up — 2026-12-01

- [x] Inspect the current hosted Change Email Address template supplied by the founder.
- [x] Add a dedicated repository template with a URL-encoded `ConfirmationURL` and a deliberate Continue step.
- [x] Repair the author portal parser and fail-closed validation for Supabase verification URLs.
- [x] Keep the email-change callback on the author portal's canonical page path.
- [x] Run JavaScript syntax checks on the updated author portal and inline parser.
- [ ] Copy `supabase/templates/email_change.html` into Supabase Dashboard → Authentication → Email Templates → Change Email Address.
- [ ] Deploy the updated Task 003 frontend to the intended Firebase Hosting target.
- [ ] Verify the Supabase Auth Site URL and Redirect URLs include the exact hosted author portal callback.
- [ ] Request a fresh test email change and complete every confirmation sent to both inboxes; verify sign-in with the new email and existing author/submission linkage.
- [ ] Confirm invalid/expired links show a safe message and never expose an active placeholder Continue link.

**Do not reuse the previously generated one-time links.** They may be expired or already consumed. This flow is not complete until the hosted template, frontend deployment, and fresh end-to-end test all pass.


### Single-confirm author email change — 2026-12-01

- [x] Founder disabled Secure email change in Supabase Auth.
- [x] Founder enabled the current-password/security requirement for account changes.
- [x] Update repository Change Email Address template for one confirmation to the new inbox.
- [x] Add repository Email address changed notification template for the old inbox.
- [x] Update author-portal messaging to describe the single-confirm flow.
- [ ] Enable Email address changed notification in Supabase Dashboard.
- [ ] Copy/save both repository templates into the matching hosted Supabase template slots.
- [ ] Run fresh end-to-end email-change test and verify new-email sign-in plus author/submission continuity.
- [ ] Do not merge/deploy until the founder approves.


## Google Search visibility — initial technical SEO work (2026-12-01)

- [x] Record current Firebase Hosting origin: `https://better-book-club.web.app/`.
- [x] Audit the homepage and primary public page metadata.
- [x] Add canonical URLs and consistent social metadata to static public pages.
- [x] Add homepage Organization and WebSite structured data using only verified BBC identity details.
- [x] Add dynamic title, description, canonical and Open Graph metadata for collection pages.
- [x] Add dynamic book title/description/canonical/Open Graph metadata and truthful Book JSON-LD for public book details.
- [x] Add root `robots.txt` and `sitemap.xml` for stable public URLs.
- [x] Keep author portal and admin noindex; mark empty Club Journal and author submission utility page noindex until content/use warrants indexing.
- [ ] Run full HTML/JavaScript/XML validation and browser rendering tests for dynamic metadata.
- [ ] Decide and implement dynamic sitemap coverage for currently published Supabase book records; consider pre-rendering/server-rendering if Google does not reliably index JS-loaded book pages.
- [ ] Founder approves Firebase Hosting deployment of the SEO changes.
- [ ] Founder verifies the URL-prefix property in Google Search Console for `https://better-book-club.web.app/`.
- [ ] Submit `https://better-book-club.web.app/sitemap.xml` in Search Console after deployment.
- [ ] Inspect homepage, key public pages and representative book pages; monitor indexing/crawl reports. Google indexing and ranking are not guaranteed.

## Newsletter — founder decision (2026-12-01)

- [x] Provider selected: GetResponse.
- [x] Management model selected: Hybrid — BBC/Supabase manages subscribers and CSV exports; GetResponse sends campaigns.
- [x] Document separate newsletter consent, double opt-in, unsubscribe/suppression reconciliation, admin subscriber list and active-only CSV export.
- [ ] Implement newsletter schema and RLS after current priority and a fresh Supabase inspection.
- [ ] Implement public signup, confirmation and unsubscribe.
- [ ] Implement admin subscriber management and secure CSV export.
- [ ] Test manual GetResponse import and unsubscribe reconciliation.
- [ ] Evaluate API/webhook sync only after manual workflow is stable and with founder approval.
