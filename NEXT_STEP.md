# Better Book Club — Next Step

**Last reviewed:** 2026-12-01  
**Active branch:** `task-003/immersive-homepage-redesign`  
**Repository:** https://github.com/merit-gold/better-book-club

## Current state

- Approved architecture remains Firebase Hosting frontend + Supabase backend.
- The founder confirms author invitation acceptance, password creation, password reset, sign-in, successful book submission, duplicate-email testing, author status display, admin invitation/resend, submission moderation, catalogue placement, cover display, reader/contact forms, desktop/mobile checks, and basic account/session privacy checks are working.
- The earlier `permission denied for table book_submissions` symptom has stopped. The founder suspects an admin session in the same browser profile was being reused during author testing. Treat this as resolved unless it returns; use separate browser profiles for simultaneous admin and author QA.
- The author account checkbox is **compulsory**. The public form and deployed `submit-book` v19 both enforce it; no unchecked/no-account submission route is supported.
- Live Supabase Edge Functions: `submit-book` v19, `invite-author` v13, and `claim-author-account` v5 — all ACTIVE.
- Founder has explicitly approved opening author invitations to all eligible authors. Task 003 source changes remove the single-test-recipient gate; deploy and verify the updated Edge Functions before public launch.
- The author email synchronization migration is applied and verified in the live database. The Account Settings email-change UI/template still needs an end-to-end test.
- The book-cover publishing privilege migration is applied; the live grants were verified. Catalogue lifecycle browser regression remains open.
- Reader-interest and contact forms, Turnstile-backed validation, private storage and admin inboxes are implemented; end-to-end browser tests remain open.
- Newsletter is approved but not implemented.
- Do not merge to `main` without explicit founder approval.

## Immediate next actions

1. **Author submission follow-up:** core submission and duplicate-email tests are founder-confirmed. Keep the required-consent enforcement; only repeat the unchecked-consent/server rejection test if it has not been directly verified or if the flow changes.
2. **Email and invitation safety:** deploy the updated `submit-book` and `invite-author` functions after the final Firebase URL and Supabase redirect/origin settings are confirmed. Test invitations to at least two independent email addresses, including acceptance, password creation, sign-in, duplicate-email handling and admin resend. Keep request-accepted wording distinct from confirmed inbox delivery.
3. **Author access control:** founder reports the author dashboard and account/session privacy checks work. Separately confirm admin-only account denial, sign-out/expired-session handling, and remember that one browser profile shares one active Supabase login session; use separate profiles for concurrent role testing.
4. **Submission identity edge cases:** duplicate/existing-email behavior has been tested by the founder. If further regression is needed, test a linked author with the matching email and a different signed-in email using safe test identities.
5. **Account Settings:** test the email-change request, confirmation email(s), sign-in with the new address, and preservation of historical submissions. The fourth Change Email Address template has not been confirmed by the invitation/reset tests.
6. **Catalogue lifecycle:** with a safe test book, verify approve, publish, unpublish, archive to Past Features, unarchive, soft-delete, restore, and public/direct-detail visibility after each action.
7. **Public intake:** founder reports reader-interest and contact forms work. Still verify that records appear only in the correct admin inboxes and anonymous/non-admin users cannot read private records.
8. **Final browser QA:** desktop/mobile checks are founder-reported complete. Finish keyboard/focus, responsive navigation/overflow, image loading, all collection routes and Load more, book detail routes, and admin workspace visual checks.
9. **Newsletter:** implement subscriber consent, confirmation, unsubscribe/suppression, admin editor/preview, sending confirmation, and delivery tracking. This remains a separate unfinished workstream.
10. **Release review:** confirm the deployed Firebase site matches the active branch, then request founder approval before any merge to `main`, broad invitation enablement, or other release-sensitive action.

## Founder confirmation checklist

- [x] I verified the author-account consent checkbox is compulsory and cannot be bypassed.
- [x] I tested an invitation link and reached the author password-creation flow.
- [x] I created/reset an author password successfully.
- [x] I signed in successfully with the author email and password.
- [ ] I tested the admin resend/retry path from both admin screens (general resend reported working; both entry points still need explicit confirmation).
- [x] I verified an author sees the correct dashboard records.
- [ ] I verified an admin-only account cannot enter the author dashboard (keep separate from author-session checks).
- [ ] I tested Account Settings email change end to end.
- [ ] I tested the catalogue lifecycle actions and public visibility.
- [ ] I verified reader/contact submissions appear in the correct admin inboxes and remain private (forms reported working; inbox privacy still to verify).
- [ ] I completed desktop/mobile and accessibility regression checks (desktop/mobile checked; keyboard/accessibility checks remain).
- [x] I approved opening author invitations to all eligible authors.

## Safety boundaries

- Public author invitations are approved. Do not deploy the new functions until the production Firebase URL, Supabase Site URL, redirect URLs and allowed origins are confirmed.
- Do not send newsletter campaigns, merge to `main`, or change production records as test data without explicit founder approval.
- Never expose Supabase service-role keys, SMTP credentials, Turnstile secrets, or other private values in source control or chat.
- Supabase Auth accepting an email request is not proof of inbox delivery; verify actual receipt during controlled tests.

## Immediate next action — finish Account Settings email change

The frontend repair and repository email template are committed to Task 003. Before the next live test:
1. Copy `supabase/templates/email_change.html` into Supabase Dashboard → Authentication → Email Templates → Change Email Address.
2. Verify the exact Firebase Hosting Site URL and author-portal callback are allowed under Authentication → URL Configuration. Do not guess or substitute a localhost URL for the hosted production URL.
3. Deploy the updated Task 003 frontend to the intended Firebase Hosting target (do not merge to `main` without founder approval).
4. From the hosted author portal, request one fresh email change using the approved test account. Complete every confirmation email Supabase sends.
5. Verify the new email appears in Account Settings, the author can sign in with it, and all existing books/submissions remain linked.

The prior confirmation links should not be reused. This item remains open until the founder confirms the full hosted flow passes.


## Revised immediate next action — single-confirm email change

Repository changes are committed to `task-003/immersive-homepage-redesign`: the new-address confirmation template now describes one confirmation only, the old-address notification template has been added, and author-portal messaging has been updated.

Before testing, complete the manual Supabase Dashboard steps: enable **Email address changed notification**, copy/save `supabase/templates/email_change.html` into **Change Email Address**, and copy/save `supabase/templates/email_changed_notification.html` into **Email address changed notification**. Secure email change is already OFF per founder confirmation.

Then request a fresh email change and verify one link arrives at the new address, the old address receives only a notification, the new address can sign in with the existing password, and all existing author books/submissions remain linked. No Firebase deployment or merge to main without explicit founder approval.


## New founder-approved milestones — 2026-12-01

Read `docs/NEWSLETTER_AND_GOOGLE_SEARCH_MILESTONES.md` for the full implementation specification.

### Newsletter — approved, not implemented

- Provider: **GetResponse**.
- Management: **Hybrid** — BBC/Supabase manages subscriber data and CSV exports; GetResponse manages campaign creation, sending and reporting.
- Keep newsletter signup consent separate from author account/submission consent.
- Build double opt-in, secure unsubscribe, suppression reconciliation, admin-only subscriber management and active-confirmed CSV export.
- Keep Gmail SMTP for Supabase Auth/account emails. Resend is not required.
- Do not build a BBC campaign editor or campaign sender in the first newsletter release.
- Do not send campaigns or purchase a provider plan without explicit founder approval.

### Google Search visibility — current active priority

The founder wants Better Book Club to become discoverable through Google Search.

- Known hosted URL: `https://better-book-club.web.app/` (Firebase Hosting; no custom domain is currently confirmed).
- Begin technical SEO work on the Task 003 branch: audit and improve unique page titles/descriptions, canonical and social metadata; add root `robots.txt`; add a valid sitemap containing only public index-worthy URLs; review structured data and internal crawlable links.
- Audit the dynamic collection and book-detail pages. They currently depend on client-side JavaScript/Supabase data; assess whether pre-rendering or server-side metadata is needed for reliable book-level indexing.
- Preserve the public catalogue filter: only approved, published, non-deleted books may be exposed. Never put admin, author portal, account, submission, private or unpublished URLs/data in the sitemap.
- Prepare Google Search Console URL-prefix verification for `https://better-book-club.web.app/` and sitemap submission after the SEO files are deployed.
- Repository edits do not make the live website searchable until the founder approves and deploys them. Do not claim Search Console verification, sitemap submission, indexing or ranking before it is actually completed.
- No Firebase Hosting deployment or merge to `main` without explicit founder approval.

### Immediate next task

Proceed with the SEO source audit and safe technical SEO improvements on the approved Task 003 branch. Report code changes and static checks separately from founder-only Search Console and deployment actions. Newsletter implementation follows as a separate milestone.
