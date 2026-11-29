# Better Book Club — Project Execution Checklist

**Working branch:** `task-003/immersive-homepage-redesign`  
**Working rule:** ChatGPT coordinates and implements directly. Do not hand work to Claude. Keep changes scoped, inspect before editing, test before marking complete, and do not merge this branch into `main` without explicit approval.

This checklist records the founder-approved remaining work. It is a living execution record, not a claim that no other issues will be found; the full-site audit may add smaller fixes.

## A. Author submissions — CURRENT PRIORITY

Goal: accept free book submissions securely, store them privately for editorial review, and provide the promised author-account journey without implying acceptance or publication.

- [x] Inspect the existing submission page, browser code, Edge Function source, Supabase schema, storage setup, and deployed functions.
- [x] Confirm the Supabase project is healthy and the `book_submissions` table has RLS enabled.
- [ ] Correct the submission Edge Function flow so database/storage persistence succeeds before sending an invitation; handle cleanup and partial failures safely.
- [ ] Verify file content, size, required fields, URLs, consent, honeypot, and Turnstile validation server-side.
- [ ] Configure the actual Firebase Hosting origin for CORS and Auth redirect URLs.
- [ ] Configure a workable email-delivery path for author invitations/acknowledgements. Current site uses a Firebase-provided `web.app` address and has no custom domain; do not assume it can be verified as a Resend sending domain.
- [ ] Replace the Turnstile placeholder with the real site key and configure the secret securely in Supabase.
- [ ] Deploy the reviewed `submit-book` Edge Function to the connected Supabase project.
- [ ] Test successful submission, private cover storage, duplicate/existing author handling, signed-in author handling, invitation, and author portal activation.
- [ ] Test invalid/expired/missing CAPTCHA, honeypot, invalid/oversized file, malformed fields, duplicate email, and failed storage/database paths.
- [ ] Verify admin review and author privacy boundaries with anonymous, author, and admin sessions.
- [ ] Confirm the form's success/error messages accurately reflect whether the submission and invitation succeeded.
- [ ] Update project status and this checklist with test evidence.

**A is complete only when the public submission flow is configured, deployed, and verified end-to-end.** Do not mark it complete merely because code has been committed.

## B. Reader applications — APPROVED, QUEUED

- [ ] Review existing reader-programme copy and founder-approved eligibility/availability details.
- [ ] Implement an appropriate application form without inventing programme promises or eligibility rules.
- [ ] Store applications privately in Supabase with RLS and admin review workflow.
- [ ] Add validation, abuse protection, consent/privacy copy, and appropriate acknowledgement.
- [ ] Test public submission and admin-only access.

## C. General contact form — APPROVED, QUEUED

- [ ] Implement the contact form and private Supabase message storage.
- [ ] Add validation, abuse protection, privacy copy, and success/error handling.
- [ ] Configure owner/team notification only after a verified delivery route and intended recipient are confirmed.
- [ ] Test public submission and ensure messages are not publicly readable.

## D. Newsletter — APPROVED, QUEUED

- [ ] Add functional signup form(s) to the agreed website locations.
- [ ] Create subscriber storage in Supabase with consent, status, source, timestamps, and unsubscribe/suppression handling.
- [ ] Add bot protection, duplicate handling, and confirmation/double-opt-in flow.
- [ ] Integrate email delivery through a configured provider.
- [ ] Implement admin campaign drafts, editing, preview, eligible-audience review, final send confirmation, and delivery records.
- [ ] Ensure book approval or newsletter inclusion never triggers an automatic send.
- [ ] Test signup, confirmation, unsubscribe, suppression, campaign preview, and controlled sending.

## E. Club Journal hero image — APPROVED, QUEUED

- [ ] Select a suitable Unsplash editorial/reading photograph.
- [ ] Add it to the existing hero treatment with responsive crop and sufficient text contrast.
- [ ] Preserve the current page design and verify desktop/mobile presentation.

## F. Full-site audit and project documentation

- [ ] Reconcile stale/conflicting project documentation with the founder-approved Firebase + Supabase architecture and current workflow.
- [ ] Update the AI workflow documentation to reflect direct ChatGPT implementation (no Claude handoff).
- [ ] Audit public navigation, forms, links, accessibility, responsive layouts, security configuration, and broken/missing assets.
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
