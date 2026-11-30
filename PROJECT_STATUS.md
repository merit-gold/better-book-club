# Better Book Club — Project Status

**Last updated:** 2026-11-29  
**Active branch:** `task-003/immersive-homepage-redesign`  
**Repository:** https://github.com/merit-gold/better-book-club

## Current overview

- **Approved architecture:** Supabase backend + Firebase Hosting frontend.
- **Frontend:** static HTML, Bootstrap 5, CSS, and Vanilla JavaScript.
- **Backend:** Supabase PostgreSQL, Auth, Storage, and Edge Functions.
- **Local hosting:** Firebase Hosting Emulator at `http://127.0.0.1:5000`.
- **Production:** no Firebase public deployment and no merge to `main` has been authorized.
- **Implementation workflow:** ChatGPT coordinates and implements approved work directly. The former Claude handoff workflow has been retired.
- **Founder authority:** major product, policy, budget, account, publishing, deployment, and merge decisions remain with the founder.

## Workstream status

| Workstream | Current status | Remaining work |
|---|---|---|
| Author submissions | Core live flow confirmed; founder's real submission appears in the admin review queue and cover is private | Browser/session privacy checks, validation and failure-path QA, duplicate/existing-author and signed-in-author scenarios |
| Author invitations | Deferred | Do not enable until a verified sender and delivery route are configured |
| Reader interest | Implemented with private storage, Turnstile-backed server validation, and admin inbox | Local browser end-to-end test |
| General contact | Implemented with private storage, Turnstile-backed server validation, and admin inbox | Local browser end-to-end test; email notifications intentionally disabled |
| Newsletter | Approved and queued | Not started; implement only after the public intake and consent workflows are settled |
| Website corrections | Implemented on Task 003 branch | Local browser and visual QA across desktop/mobile and admin |
| Cover rights | Rights-clearance workflow and publication guard exist | Imported books remain unpublished until each cover is cleared with evidence |
| Hosting | Firebase Hosting approved; local emulator available | Founder review and explicit approval before public deployment |

## Catalogue and editorial rules

- Approved, published, non-deleted Supabase records are merged into the curated catalogue and override matching static entries.
- `data/books.json` remains the curated baseline while imported records undergo cover-rights review; newly added live catalogue entries can appear without hardcoding them into the homepage.
- A live published record takes precedence over its matching curated JSON entry.
- Homepage Featured shelf: maximum five books.
- Homepage Worth Discovering shelf: maximum four books.
- Explore previews: maximum five books per collection.
- Each collection has a dedicated catalogue page with progressive Load more behaviour.
- Live collection order uses collection-assignment timestamps so newly added titles rise to the top.
- Imported catalogue records remain unpublished until cover permissions and internal evidence are verified.

## Public forms and privacy

- Author submissions are stored privately for editorial review. Submission does not guarantee acceptance or publication.
- Reader interest is an expression of interest, not programme acceptance; reader programmes remain planned until formally opened.
- General contact messages are stored privately for admin review.
- Admin inbox reads/updates are restricted to administrators. Anonymous users cannot read private records.
- Email notifications are disabled where no verified delivery route exists.
- Privacy Notice states that a fixed retention schedule still requires review before public launch.

## Admin-to-public catalogue audit — 2026-11-30

A founder browser review identified missing collection hero photography, stale public books remaining visible after unpublish/archive/delete, and a non-working publish path. Source inspection confirmed the public catalogue was merging stale static JSON with live published rows, and the submission approval RPC was not transferring the original private submission cover into the new book's private cover area. The Task 003 branch now addresses those source-level causes, adds a recovery control for previously converted submissions, and improves admin update feedback. Browser verification is still required. No live records or storage objects were changed during this audit.

## Task 003 website corrections

Implemented on the active branch:
- Discord contact links directly to the founder's Discord profile for private DMs; BBC does not advertise a Discord server or invite.
- Homepage Featured and Worth Discovering shelves are dynamically sourced from collection membership and ordered by live assignment dates when available.
- Explore collection previews are capped at five cards, with “See more” links.
- The Explore collection navigation and homepage collection links route to dedicated collection pages.
- Dedicated collection pages show the full catalogue in batches of twelve with a Load more control.
- Admin book, submission, and journal actions use a shared accessible confirmation dialog instead of native JavaScript confirmation prompts.
- Club Journal hero uses a free-to-use Unsplash editorial photograph with responsive crop and contrast shading.

## Verification status

Completed static checks:
- Local HTML href/src references resolve across all pages.
- In-page anchor targets exist.
- Buttons declare their type; images include alt attributes.
- External links opening new tabs include rel protections.
- Every HTML page has an h1.
- JavaScript scan found no remaining native `alert()`, `confirm()`, or `prompt()` calls.

Still required:
- Local browser end-to-end testing of reader/contact forms and admin inboxes.
- Browser tests for all five collection routes, newest-first ordering, preview limits, and Load more.
- Keyboard and focus testing of the shared confirmation dialog.
- Desktop/mobile visual review of every public page and the admin workspace.
- Real anonymous/admin/author session privacy checks where test identities are available.

## Immediate next step

Follow `NEXT_STEP.md` and `PROJECT_EXECUTION_CHECKLIST.md`. Keep all changes on the active Task 003 branch. Do not merge to `main`, deploy Firebase Hosting, send emails/campaigns, enable author invitations, or alter real production records without explicit founder approval.

## Historical record

Older planning and implementation notes are preserved in `CHANGELOG.md`, `DECISIONS.md`, and the repository history. If an older document conflicts with this current status, the latest founder-approved decisions and actual repository/service state take precedence.


## Founder review update — 2026-11-30

The founder has reviewed and checked the public design, author submission UI/core flow, reader/contact forms, admin layout, Turnstile hostname, and privacy wording. These are founder-reviewed, not a substitute for remaining author-session and full regression checks.

### Catalogue lifecycle blocker

- Publishing is currently blocked. Live logs show `publish-book-cover` returning HTTP 403 for the founder's authenticated account.
- The founder's account is present as an owner in `public.admin_members`; however, the Supabase `service_role` lacks the table privileges the Edge Function needs to verify membership and promote a cover.
- A least-privilege migration has been committed to the Task 003 branch: `20261130113000_grant_book_cover_publishing_privileges.sql`. It grants `SELECT` on `public.admin_members` and `SELECT, UPDATE` on `public.books` to `service_role` only. It has not yet been applied to the live Supabase project.
- The admin UI now has explicit Archive/Unarchive state handling and verifies returned status values for lifecycle actions. Browser verification is still pending.
- Do not mark publish, unpublish, archive, restore or delete lifecycle checks complete until the live migration is approved/applied and the browser regression test passes.


## Catalogue archive semantics — 2026-11-30

The founder clarified that Past Features is the public archive of previously featured books. The admin **Archive** action now keeps a book published, assigns it to the `past-features` collection, removes it from `featured`, and preserves other collection assignments. **Unpublish** remains the separate action that removes public visibility and clears the Past Features assignment. **Unarchive** removes the Past Features assignment and clears the archive marker while keeping the book published. The implementation is committed on the Task 003 branch; founder browser verification is the next gate.


## Author invitations — 2026-11-30

- Submission consent is now optional: authors can submit a book without requesting an account.
- When the author opts in, the submission workflow records the request and is prepared to send an Auth invitation after the invitation feature flag is enabled.
- Invitation delivery outcomes are tracked privately in `author_invitations` (not sent, pending, sent, failed, accepted), with attempt count and delivery error metadata.
- Admin fallback actions are available for opted-in author profiles, including a resend path for authors who missed the original email. The Edge Function validates the signed-in BBC admin server-side; only owners/admins can invite.
- Invitation acceptance is a separate claim step: the author sets a password, the claim function verifies the invitation email/account, then links `authors.auth_user_id`. This prevents a signed-in admin account from automatically receiving author-dashboard access.
- The author portal now checks for a linked author profile before displaying any dashboard data. A valid admin session without an author profile is not sufficient.
- SMTP settings have been saved by the founder, but delivery has not yet been tested. `AUTHOR_INVITATIONS_ENABLED` remains disabled/unset; no invitation emails have been sent by this implementation.
- New Edge Functions are deployed: `invite-author` v6 and `claim-author-account` v2; `submit-book` is v9. All invitation sends remain disabled until the controlled founder test is approved and passes.
- The invitation tracking migration is applied to the live project and committed to this branch. No real author records or submissions were modified.

- Latest deployed function versions: `submit-book` v10, `invite-author` v6, `claim-author-account` v2. A test-only allowlist is implemented using `AUTHOR_INVITATIONS_TEST_MODE=true` and `AUTHOR_INVITATION_TEST_EMAIL=<one personal test address>`; the global `AUTHOR_INVITATIONS_ENABLED` flag remains unset/false. No invitation email has been sent.


## Author onboarding corrections — 2026-11-30 (branch implementation; deployment pending)

- Corrected the author portal flow so invitation acceptance and password recovery are separate actions. The email action is captured before Supabase Auth consumes the URL fragment; invitation setup displays the invited email and available author name as read-only, requires password + confirmation, claims the author profile, signs out, and then asks the author to sign in.
- Password recovery now opens the same dedicated password form in recovery mode, requires password confirmation, updates the password, and returns the user to sign in without running the author-claim function.
- Added a consent-aware submission success card: opt-in authors are told to check inbox/spam for setup instructions; authors who decline an account are told how to request dashboard access later without resubmitting.
- Corrected the branch's `submit-book` validation so account-creation consent is optional, as previously agreed.
- Changed resend handling to request a fresh one-time magic link for an existing invited user with automatic account creation disabled. Admin copy now describes this as a setup-link retry and avoids claiming inbox delivery from an accepted Auth API response.
- Added `docs/AUTHOR_EMAIL_TEMPLATES.md` with invitation, magic-link retry, and password-reset copy, including a copy/paste link fallback.
- Browser JavaScript syntax checks passed. The Supabase Edge Function changes are committed to the Task 003 branch but have NOT been deployed; live versions remain submit-book v13, invite-author v9, claim-author-account v5 until explicit deployment approval. Firebase Hosting has not been deployed. The founder must update hosted Supabase Auth email templates from the new document and run the end-to-end invitation/recovery tests.


## One-time email link diagnosis — 2026-11-30

The founder confirmed that the initial author invitation email arrived. Read-only Supabase Auth logs for the later link tests show successful verification redirects followed by repeated `One-time token not found / Email link is invalid or has expired` responses, consistent with a one-time link being opened/consumed more than once. The logs also show a recovery request rejected with HTTP 429 because another email was requested within the 60-second security interval. The author portal now has a non-redirecting verification gate: the email link opens a page with an explicit Continue action and a copyable verification URL, reducing the chance that an email preview scanner consumes the token. The Supabase templates must be updated to use the documented fragment-based gate links.


## Author onboarding function deployment — 2026-11-30

Founder approved deployment for testing. Deployed and verified in Supabase project `bocofanmzeskcpodfamo`:
- `submit-book` v14, ACTIVE, `verify_jwt=false`: optional account-creation consent is accepted; the invitation test-email allowlist logic remains in place.
- `invite-author` v10, ACTIVE, `verify_jwt=true`: admin invitation retry uses a fresh one-time magic-link request, permits retrying a stuck pending state, and returns accurate request-accepted (not inbox-delivered) messaging.

The live Edge Function list confirms both versions and JWT settings. The other functions were not changed. Global invitations remain disabled; the test-mode/test-email secrets are expected to remain configured as previously set, but their values were not read or changed. Frontend author-portal and submission-page changes remain on the Task 003 branch and require Firebase Hosting deployment before the full experience can be tested. Hosted Supabase Auth email templates still need to be updated from `docs/AUTHOR_EMAIL_TEMPLATES.md`.


## Author account consent requirement — 2026-11-30 (latest decision)

The founder has changed the submission policy: the author-account invitation checkbox is **mandatory**. The public form now marks it required and explains that the free account is needed to follow a submission. The browser handler and Edge Function source both enforce the consent; the server records the consent timestamp for every accepted submission. The no-account submission path and its success message have been removed. If invitation delivery fails, the submission remains saved and the admin can retry the invitation. These frontend and Edge Function source changes are committed to Task 003; the updated Edge Function has not been deployed, and Firebase Hosting has not been deployed. The currently deployed submit-book function remains v14 until separately approved.


## Author account settings — email change (2026-11-30)

- Added an Account Settings section to the author dashboard with the current sign-in email and a request-new-email form.
- Email changes use Supabase Auth `updateUser` with an explicit author-portal redirect. Supabase's secure email-change confirmation remains responsible for verifying the requested address (and, when Secure email change is enabled, both current and new inboxes).
- Added a database migration that synchronizes `authors.email` only after the authenticated Supabase Auth email is actually changed. Historical `book_submissions.submitter_email` and `author_invitations.email` values are intentionally preserved as submission/invitation snapshots.
- Added the fourth Supabase Auth email template, **Change Email Address**, to `docs/AUTHOR_EMAIL_TEMPLATES.md`. The hosted template still needs to be pasted into Supabase Dashboard manually.
- Branch-only implementation. Migration has not been applied to the live database; Firebase Hosting has not been deployed. Test only with the approved allowlisted email after the migration and frontend are separately approved and deployed.


### Live Supabase migration applied — author email synchronization (2026-11-30)

- Founder explicitly approved applying `sync_author_email_after_auth_change` to the live Supabase project.
- Migration applied successfully. The `auth.users` email-update trigger and protected `authors` self-update guard were verified in the live database.
- A rollback-only integration test created a temporary Auth user and author profile inside a transaction, changed the Auth email, confirmed the linked author email synchronized, and rolled the transaction back. Verification found zero leftover test Auth users.
- The sync trigger function is not executable by `anon`, `authenticated`, or `public`; it runs only through the database trigger.
- No real author, submission, or invitation data was modified by the test. Firebase frontend is not deployed. Public invitations remain restricted to the existing test allowlist.
