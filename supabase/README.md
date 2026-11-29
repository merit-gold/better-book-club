# Supabase — Better Book Club

This directory contains the database foundation for BBC's Phase 1 backend.

## Approved architecture

- **Frontend hosting:** Firebase Hosting.
- **Backend:** Supabase.
- **Database:** Supabase PostgreSQL.
- **Frontend:** Existing HTML5, Bootstrap 5, and Vanilla JavaScript.
- **Newsletter campaigns and delivery:** deliberately deferred to a later, separate phase.

A founder-owned Supabase project has now been connected for Phase 1 development. The founder should own the Supabase and Firebase accounts. No paid plan, billing method, or production resource should be activated without explicit approval.

## Phase 1 migration

The first migration is:

`migrations/202611280001_initial_core_schema.sql`

It creates:
- Administrator membership and role records linked to Supabase Auth users.
- Authors and canonical book records.
- Editorial collections and the many-to-many book/collection relationship.
- Private author book submissions.
- Admin-created and externally sourced posts with distinct content origins.
- An administrative audit log.
- Database enums, indexes, timestamp triggers, and Row Level Security policies.
- The five BBC editorial collections.

Public read policies expose only approved and published books, active collections containing such books, their collection links, and published posts. Private submissions and administrative records have no public read policy. No public write policies are added in this initial migration.

## Important setup and security notes

1. The connected project is the Phase 1 development project; do not connect production data during initial testing.
2. The core schema and admin-membership, book, submission, post, author-audit and policy-hardening migrations have been applied to the development project. The founder has successfully tested admin sign-in. OTP expiry was adjusted by the founder. Leaked-password protection is unavailable on the current plan and remains a known plan limitation. Current admin screens cover books, authors, submissions and admin-authored posts. The author submission form, author portal, and submission Edge Function source are in the development branch; public intake remains disabled until Turnstile, site URL, Auth redirects, and reliable email delivery are configured.
3. Apply migrations only after the SQL has passed review and the target project has been reconfirmed.
4. Create the first Auth user through Supabase Auth administration. Then grant that user the `owner` role by inserting their Auth user UUID into `public.admin_members` using the SQL editor as a trusted project owner. Never create a public admin sign-up route.
5. Do not put a service-role key, database password, access token, or other secret in this repository or browser JavaScript.
6. Review and test Row Level Security with anonymous, ordinary authenticated, and administrator sessions before connecting the public website.
7. The curated catalogue has been imported to development Supabase as approved but unpublished records. Cover rights must be verified before any of these records are published.

## Author portal and submission workflow

The founder approved a concise public submission form, invitation-based account creation, one author account for multiple books, author self-service profile completion, and a private status dashboard. Authors can read only their own profiles, submissions, books, and author-visible status events. Admin notes remain private. The author_status_events table intentionally stores author-visible messages only.

The submission Edge Function source is in supabase/functions/submit-book/index.ts. It requires SITE_URL and TURNSTILE_SECRET_KEY secrets and uses Supabase Auth invitation email. The form's Turnstile site-key placeholder must be replaced with the real site key. Do not expose the form as accepting submissions until those settings and email delivery are tested. The private submission-covers bucket keeps submitted covers inaccessible to the public; admin review creates short-lived signed previews.

## Current boundary

This is a schema foundation, not a finished backend. It does not yet include:
- Edge Function deployment/configuration and public submission activation, admin audit-history screens, and public catalogue integration.
- Book/submission management UI or public submission intake.
- Public cover promotion after rights clearance and reader-facing catalogue integration.
- Newsletter subscriber management, campaign editor, or email delivery.
- Firebase Hosting configuration or deployment.

Those items will be implemented and tested in their planned milestones.

## 2026-11-29 — Catalogue and cover rights implementation

- 202611300004_book_cover_workflow.sql adds cover_storage_path and private cover_rights_note, a private upload bucket, and a public delivery bucket. Private cover objects are writable only by BBC admins.
- 202611300005_import_curated_catalogue.sql imports 13 curated books, 10 author profiles and 18 collection assignments. All 13 records are approved but unpublished and have cover_rights_status='unverified'. No book was made public by the import.
- 202611300006_cover_rights_publication_guard.sql requires an approved book, a cleared cover rights status, a non-empty internal permission record, a public cover URL, and a non-deleted record before publication.
- publish-book-cover is deployed with JWT verification. It checks admin membership and rights evidence, copies an uploaded private cover to the public bucket, and updates the book's public cover URL.
- Admins upload cover artwork directly in the book editor. Source/provenance fields are retained in the database for legacy records but removed from the routine editor. The slug is generated automatically.
- Public homepage, Explore, and detail pages query approved/published Supabase records and merge them with the existing curated JSON catalogue until the rights review and publication migration is complete.
- Published admin posts appear on pages/journal.html; the public page reads only published, non-deleted posts.
- The author submission section now appears as the third content section on the For Authors page.

The public submission Edge Function remains disabled/not deployed until Turnstile, site URL, Auth redirect and invitation email configuration are complete. Do not accept public submissions yet.
