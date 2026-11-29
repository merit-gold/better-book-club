# Supabase — Better Book Club

This directory contains the database foundation for BBC's Phase 1 backend.

## Approved architecture

- **Frontend hosting:** Firebase Hosting.
- **Backend:** Supabase.
- **Database:** Supabase PostgreSQL.
- **Frontend:** Existing HTML5, Bootstrap 5, and Vanilla JavaScript.
- **Newsletter campaigns and delivery:** deliberately deferred to a later, separate phase.

No Supabase project has been provisioned by this repository change. The founder should own the Supabase and Firebase accounts. No paid plan, billing method, or production resource should be activated without explicit approval.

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

1. Create a Supabase project under the founder's account when ready.
2. Start with a development project; do not connect production data during initial testing.
3. Install and use the Supabase CLI, link the intended project, and inspect the migration before applying it.
4. Apply migrations through the CLI so schema changes remain version-controlled.
5. Create the first Auth user through the Supabase Auth administration interface. Then grant that user the `owner` role by inserting their Auth user UUID into `public.admin_members` using the SQL editor as a trusted project owner. Never create a public admin sign-up route.
6. Do not put a service-role key, database password, access token, or other secret in this repository or browser JavaScript.
7. Review and test Row Level Security with anonymous, ordinary authenticated, and administrator sessions before connecting the public website.
8. Do not import the current `data/books.json` into a live database until the migration mapping has been reviewed and the development schema has passed tests.

## Current boundary

This is a schema foundation, not a finished backend. It does not yet include:
- A connected Supabase project or applied remote migration.
- Admin login screens or dashboard.
- Book/submission management UI or public submission intake.
- Storage buckets and cover upload handling.
- Newsletter subscriber management, campaign editor, or email delivery.
- Firebase Hosting configuration or deployment.

Those items will be implemented and tested in their planned milestones.
