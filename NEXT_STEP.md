# Better Book Club — Next Step

## Current state

- Active branch: task-003/immersive-homepage-redesign. Do not merge to main without explicit founder approval.
- Approved architecture: Supabase backend + Firebase Hosting frontend. No paid plan or production deployment is authorized.
- Founder has successfully signed in as BBC owner.
- Admin workspace manages books, authors, submissions and admin-authored posts.
- Author portal foundation is in progress: author account ownership, author-only read policies, profile fields, private status history, concise submission form UI, author dashboard UI and server-side submission function source are committed.
- Development Supabase migrations for author ownership/status history, private cover storage, and submission privacy are applied and schema-verified.
- Submitted cover files remain private during review; admin-only signed previews are supported.
- External publication/reading links are stored separately on canonical book records and exposed in the book detail CTA.
- The public submission endpoint is not deployed or accepting submissions. Turnstile site/secret keys, BBC site URL/Auth redirect configuration and reliable invitation email delivery must be configured first.
- Public catalogue pages still use the curated JSON dataset; Supabase catalogue integration and migration of curated records remain outstanding.
- No browser end-to-end QA has been performed. No merge to main or production deployment has occurred.
- Newsletter subscriber and campaign features remain deferred.

## Immediate next actions

1. Configure Turnstile and transactional email; set Edge Function secrets and Supabase Auth redirect allowlist.
2. Deploy and test the submission Edge Function, invitation acceptance and account setup.
3. Complete author dashboard QA: profile editing, multiple books, status history, private-note isolation and author ownership boundaries.
4. Add a safe workflow for promoting submitted covers only after rights clearance.
5. Integrate homepage, Explore and book detail pages with approved/published Supabase records while preserving the existing curated catalogue until import is verified.
6. Run role-specific RLS and browser end-to-end tests.
7. Continue audit-history view and curated catalogue data cleanup.

## Security and scope

- Never expose Supabase service-role keys in browser code.
- Authors can read only their own profile, submissions, books and author-visible events. Admin notes remain private.
- Public intake must fail closed until CAPTCHA and email invitation configuration is complete.
- Do not collect newsletter subscribers or build newsletter delivery in this phase.
- No paid services, production deployment or merge to main without explicit founder approval.
