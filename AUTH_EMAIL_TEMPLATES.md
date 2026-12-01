# BBC Author Authentication Email Setup

The author invitation and password-reset pages are separate:

- Invitation acceptance: `/pages/accept-invitation.html`
- Password reset: `/pages/reset-password.html`
- Normal author sign-in: `/pages/author-portal.html`

## Current tested email templates

The founder has confirmed that invitation acceptance and password reset work with the current hosted templates. The matching repository templates are:

- **Invite User:** `supabase/templates/invite.html`
- **Magic Link:** `supabase/templates/magic_link.html`
- **Reset Password:** `supabase/templates/recovery.html`

These three templates use Supabase's `{{ .ConfirmationURL }}` directly as the href behind descriptive clickable text. The Edge Functions supply the redirect destinations. Do not replace this with a guessed URL or a fragment-based URL unless the frontend callback implementation is changed and retested.

The buttons hide the raw URL behind labels such as **Accept your invitation**, **Continue to author account setup**, and **Reset my password**. The copy-link fallback tells recipients to right-click the action text, copy its link address, and paste it into the browser.

## Supabase Dashboard configuration

Hosted Auth templates are managed in Supabase Dashboard; committing HTML files to GitHub does not automatically update the hosted templates.

1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Keep the existing Site URL unchanged.
3. Confirm the exact production URLs are in **Redirect URLs**:
   - `https://YOUR-FIREBASE-HOST/pages/accept-invitation.html`
   - `https://YOUR-FIREBASE-HOST/pages/reset-password.html`
4. Open **Authentication → Email Templates** and confirm the three templates match their repository versions.
5. Save any changes and test only with the approved test inbox.

## Invitation restriction

Both `submit-book` and `invite-author` enforce the strict test-recipient allowlist while `AUTHOR_INVITATIONS_TEST_MODE=true`. The global `AUTHOR_INVITATIONS_ENABLED` flag cannot bypass that restriction. Keep general invitations closed until the founder explicitly approves wider rollout.

## Author account consent

The account invitation checkbox is **compulsory**. The public form, browser handler, and deployed `submit-book` v19 require consent. An unchecked submission is rejected; there is no no-account submission path. If the email request fails, the submission remains saved and an administrator can retry.

## Separate item still to test

The fourth **Change Email Address** Auth template is documented in `docs/AUTHOR_EMAIL_TEMPLATES.md`. Account Settings email change has not been confirmed by the invitation and password-reset tests; test it separately before treating that feature as complete.

## Delivery note

A successful Supabase Auth response confirms that Supabase accepted the request, not that the email reached the inbox. During controlled tests, check the actual inbox and spam/junk folders. Avoid repeated requests: one-time links can expire or be consumed, and Auth has rate limits.

## Account Settings email change — single-confirmation flow

The agreed author experience is:

1. The signed-in author requests an email change.
2. Supabase sends one confirmation link to the **new email address**.
3. The author opens the BBC secure confirmation gate and chooses **Continue securely**.
4. Supabase completes the Auth email change. The author signs in with the new email and existing password.
5. Supabase sends an **Email address changed notification** to the old email. It is informational only and requires no action.

### Repository templates

- Change Email Address: `supabase/templates/email_change.html`
- Email address changed notification: `supabase/templates/email_changed_notification.html`

The confirmation template keeps the URL-encoded `{{ .ConfirmationURL | urlquery }}` fragment because the author portal deliberately validates the one-time verification URL before enabling Continue. Do not replace this with an unvalidated raw redirect or edit `authors.email` in the browser. The protected Auth-to-author synchronization trigger remains responsible for updating the linked author profile after Auth confirms the change.

### Supabase Dashboard settings

- **Authentication → Providers → Email → Secure email change:** OFF. This makes the new-address confirmation sufficient.
- **Authentication → Email Templates → Notifications → Email address changed:** ON. This sends the security notification to the previous address after the change completes.
- **Authentication → Email Templates → Change Email Address:** copy the repository template above.
- **Authentication → Email Templates → Email address changed notification:** copy the repository notification template above.

Supabase notification templates are disabled unless explicitly enabled. The notification template uses `{{ .OldEmail }}` and `{{ .Email }}`; those variables are specific to this notification template. See the [Supabase Auth email-template documentation](https://supabase.com/docs/guides/auth/auth-email-templates).

**Important:** GitHub commits do not update hosted Supabase templates or Auth settings. The founder has confirmed Secure email change is OFF. The notification toggle and both hosted template updates still need to be confirmed in the Dashboard.

### Password-change protection

The founder has enabled the current-password/security requirement in Supabase Auth settings. This is intended to protect sensitive password changes; it should not be described as requiring authors to re-enter a password for ordinary biography, website, or social-link edits. Keep routine profile editing convenient.

### Verification required before release

- [ ] Confirm the Email address changed notification toggle is ON.
- [ ] Copy both repository templates into their matching hosted Supabase template slots and save.
- [ ] Confirm the production Site URL and allowed author-portal callback URL.
- [ ] Request a fresh email change using the approved test account.
- [ ] Confirm only the new inbox receives the confirmation link.
- [ ] Confirm the old inbox receives a security notification after completion, with no action required.
- [ ] Confirm Auth and the linked author profile show the new address.
- [ ] Confirm sign-in succeeds with the new email and existing password, while the old email no longer signs in.
- [ ] Confirm existing submissions/books remain linked to the same author.
- [ ] Confirm expired or malformed links fail safely.

Do not reuse old one-time links. Do not merge or deploy to Firebase until the founder approves the release step.
