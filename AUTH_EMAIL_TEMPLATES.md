# BBC Author Authentication Email Setup

The author invitation and password-reset pages are now separate:

- Invitation acceptance: `/pages/accept-invitation.html`
- Password reset: `/pages/reset-password.html`
- Normal author sign-in: `/pages/author-portal.html`

## Required Supabase Dashboard settings

These hosted Auth email templates are managed in the Supabase Dashboard; committing the HTML files to GitHub does not automatically replace the hosted templates.

1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Keep the existing Site URL unchanged.
3. Add both exact URLs below to **Redirect URLs**, replacing the host with the Firebase Hosting domain configured in the `SITE_URL` Edge Function secret:
   - `https://YOUR-FIREBASE-HOST/pages/accept-invitation.html`
   - `https://YOUR-FIREBASE-HOST/pages/reset-password.html`
4. Open **Authentication → Email Templates** and update:
   - **Invite user** using `supabase/templates/invite.html`
   - **Magic link** using `supabase/templates/magic_link.html` (the resend action uses Supabase's OTP/magic-link email flow)
   - **Reset password** using `supabase/templates/recovery.html`
5. Save each template.

The templates place the secure URL behind readable link text such as **Accept your invitation** and **Reset my password**. They also explain how to right-click the link, copy its address, and paste it into the browser if clicking does not work.

## Deployment

The `submit-book` and `invite-author` Edge Functions were deployed after updating their callback destinations. The static pages and JavaScript are in the GitHub branch `task-003/immersive-homepage-redesign`; pull that branch and deploy the Firebase Hosting site before testing the new pages.

## Invitation restriction

Do not turn on general author invitations yet. Both Edge Functions still enforce the exact configured test recipient while `AUTHOR_INVITATIONS_TEST_MODE=true`. The global `AUTHOR_INVITATIONS_ENABLED` flag cannot bypass that restriction.

## Author account choice on submission

The account invitation checkbox is optional. A book can be submitted without an account. If an author later asks for an account, an administrator must confirm that request before using the Invite Author or resend action. That confirmation is recorded against the submission before the function proceeds, and the test-recipient restriction still applies.
