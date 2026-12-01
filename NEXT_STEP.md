# Better Book Club — Next Step

**Last reviewed:** 2026-11-30  
**Active branch:** `task-003/immersive-homepage-redesign`  
**Repository:** https://github.com/merit-gold/better-book-club

## Current state

- Approved architecture remains Firebase Hosting frontend + Supabase backend.
- The founder confirms author invitation acceptance, password creation, password reset, and sign-in are working.
- The author account checkbox is **compulsory**. The public form and deployed `submit-book` v19 both enforce it; no unchecked/no-account submission route is supported.
- Live Supabase Edge Functions: `submit-book` v19, `invite-author` v13, and `claim-author-account` v5 — all ACTIVE.
- Invitations remain in strict test-recipient mode. Do not enable general author invitations until the founder explicitly approves the wider rollout.
- The author email synchronization migration is applied and verified in the live database. The Account Settings email-change UI/template still needs an end-to-end test.
- The book-cover publishing privilege migration is applied; the live grants were verified. Catalogue lifecycle browser regression remains open.
- Reader-interest and contact forms, Turnstile-backed validation, private storage and admin inboxes are implemented; end-to-end browser tests remain open.
- Newsletter is approved but not implemented.
- Do not merge to `main` without explicit founder approval.

## Immediate next actions

1. **Author submission regression:** confirm the checkbox is visibly required; try submitting without ticking it and verify the browser blocks it. Confirm the server also rejects a request without consent. Then test a valid submission with the allowlisted test email.
2. **Email and invitation safety:** verify the test-mode secret and exact test recipient in Supabase Edge Function Secrets without sharing secret values. Test the admin resend action from both the submission review panel and author list. Confirm the UI says a request was accepted, not that inbox delivery is guaranteed.
3. **Author access control:** sign in as an author and verify only that linked author's submissions/books are visible. Sign in as an admin-only account and confirm it cannot access author dashboard data. Test sign-out and expired-session handling.
4. **Submission identity edge cases:** test an already-linked author signing in with the matching email, a different signed-in email submitting a new book, and duplicate/existing author profiles. Use safe test identities and avoid unnecessary production records.
5. **Account Settings:** test the email-change request, confirmation email(s), sign-in with the new address, and preservation of historical submissions. The fourth Change Email Address template has not been confirmed by the invitation/reset tests.
6. **Catalogue lifecycle:** with a safe test book, verify approve, publish, unpublish, archive to Past Features, unarchive, soft-delete, restore, and public/direct-detail visibility after each action.
7. **Public intake:** test reader-interest and contact forms; verify records appear only in the correct admin inboxes and anonymous visitors cannot read private records.
8. **Final browser QA:** complete desktop/mobile, keyboard/focus, responsive navigation, images, forms, collection routes, book detail routes, and admin workspace checks.
9. **Newsletter:** implement subscriber consent, confirmation, unsubscribe/suppression, admin editor/preview, sending confirmation, and delivery tracking. This remains a separate unfinished workstream.
10. **Release review:** confirm the deployed Firebase site matches the active branch, then request founder approval before any merge to `main`, broad invitation enablement, or other release-sensitive action.

## Founder confirmation checklist

- [ ] I verified the author-account consent checkbox is compulsory and cannot be bypassed.
- [x] I tested an invitation link and reached the author password-creation flow.
- [x] I created/reset an author password successfully.
- [x] I signed in successfully with the author email and password.
- [ ] I tested the admin resend/retry path from both admin screens.
- [ ] I verified an author sees only their own dashboard records.
- [ ] I verified an admin-only account cannot enter the author dashboard.
- [ ] I tested Account Settings email change end to end.
- [ ] I tested the catalogue lifecycle actions and public visibility.
- [ ] I tested reader/contact submissions and admin inbox privacy.
- [ ] I completed desktop/mobile and accessibility regression checks.
- [ ] I approved the decision to open author invitations beyond the test recipient (keep unchecked until explicitly approved).

## Safety boundaries

- Keep the author invitation test-recipient restriction in place. Do not change secrets or enable general invitations without explicit founder approval.
- Do not send newsletter campaigns, merge to `main`, or change production records as test data without explicit founder approval.
- Never expose Supabase service-role keys, SMTP credentials, Turnstile secrets, or other private values in source control or chat.
- Supabase Auth accepting an email request is not proof of inbox delivery; verify actual receipt during controlled tests.
