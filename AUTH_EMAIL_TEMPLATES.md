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
