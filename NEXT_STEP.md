# Better Book Club — Next Step

## Current state

- Active branch: task-003/immersive-homepage-redesign. Do not merge to main without explicit founder approval.
- Supabase development project is active; Firebase Hosting is the approved frontend hosting choice. No production deployment or paid plan is authorized.
- Admin workspace manages books, authors, submissions and admin-authored posts.
- The Add/Edit Book form is simplified. Cover artwork is uploaded privately; internal permission evidence is recorded separately. The cover is copied to public storage only after rights clearance.
- 13 curated books, 10 author profiles and 18 collection assignments have been imported into Supabase. All 13 books are approved but unpublished, with cover rights unverified. This is intentional: the import did not automatically publish any covers.
- Homepage, Explore and book-detail pages now query published Supabase records and merge them with the existing curated JSON catalogue while the initial records undergo rights review.
- Club Journal is available at pages/journal.html and displays published, non-deleted admin posts. Admin has a shortcut to the public Journal.
- Author submission invitation is now the third content section on the For Authors page.
- The publish-book-cover Edge Function is deployed with JWT verification. It requires an admin account, cleared rights status, internal permission evidence and a private uploaded cover before public promotion.
- Public book visibility is guarded by database checks: approved, published, non-deleted, cleared cover rights, internal evidence and a public cover URL.
- Public author submission remains inactive; the submit-book Edge Function is not deployed. Turnstile, site URL/Auth redirect configuration and invitation email delivery must be completed first.
- No browser end-to-end QA, production deployment, or merge to main has occurred. Newsletter remains deferred.

## Immediate next actions

1. Review cover permissions for the 13 imported catalogue books. Obtain author/rights-holder permission or replace the covers with authorised artwork, then upload and publish cleared covers.
2. Configure Turnstile, site URL and Supabase Auth redirect allowlist; select/configure reliable invitation email delivery.
3. Deploy and test the author submission function and full invitation acceptance journey.
4. Complete author dashboard and role-specific RLS browser testing.
5. Run browser QA for homepage, Explore, book detail, Club Journal and admin publishing.
6. Complete searchable admin audit-history view and resolve relevant database performance warnings.
7. Configure Firebase Hosting after founder review. Do not deploy or merge to main without explicit approval.

## Security and scope

- Never expose Supabase service-role keys in browser code.
- Authors can read only their own profiles, submissions, books and author-visible events. Admin notes remain private.
- Public submissions must fail closed until CAPTCHA and invitation email configuration are tested.
- Newsletter subscriber and campaign features remain deferred.
