# Better Book Club — Decisions Register

## 1. Purpose

This document records important decisions about the Better Book Club (BBC) project.

It helps ChatGPT, Claude, the founder, and any future collaborator work from the same agreed information.

A proposal is not an approved decision. Do not treat an undecided item as final merely because it appears in a planning document.

## 2. Decision Status

Use these labels when recording decisions:

- **Approved** — the founder has explicitly agreed.
- **Proposed** — a recommendation is awaiting approval.
- **Under review** — options are being evaluated.
- **Deferred** — intentionally postponed.
- **Rejected** — considered and not selected.

When a decision changes, update this register and add an entry to `CHANGELOG.md`.

## 3. Approved Project Direction

| Area | Current position | Status |
|---|---|---|
| Project name | Better Book Club (BBC) | Approved |
| Project purpose | An independent literary discovery and reader community platform | Approved |
| Editorial approach | BBC independently discovers and evaluates books; author submissions are not the only discovery source | Approved |
| Final book selection | The founder makes the final approval decision | Approved |
| AI research support | ChatGPT researches and prepares shortlists; Claude independently cross-checks and supports implementation/content organisation | Approved |
| Source of project documentation | The GitHub repository is the shared project reference | Approved |
| Existing logo | Preserve the existing BBC logo; do not redesign it without approval | Approved |
| Frontend stack | HTML5, Bootstrap 5, Vanilla JavaScript, and custom CSS | Approved (2026-11-27) |
| Repository structure | Keep the existing structure; documentation stays at the repository root (no `docs/` folder) | Approved (2026-11-27) |
| Book pages | Individual static pages, each with its own title, description, and social-sharing metadata | Approved (2026-11-27) |
| Main navigation | Home, Explore Books, For Authors, For Readers, About, Contact; Newsletter on the homepage and footer | Approved (2026-11-27) |
| First implementation task | Backend-free Foundation Skeleton (no database, backend, authentication, newsletter integration, paid services, or functional forms) | Approved (2026-11-27) |
| Visual direction | Premium, literary, welcoming, distinctive, and responsive | Approved direction |
| Homepage hero headline | “Discover Stories Worth Your Time.” | Approved (2026-11-27) |
| Homepage editorial section name | “Worth Discovering” for noteworthy book selections, without implying a popularity ranking | Approved (2026-11-27) |
| Homepage purpose and book-preview principle | Homepage acts as a discovery gateway; Featured Books visibly previews actual approved catalogue entries, while Worth Discovering creates an editorial reason to explore | Approved (2026-11-27) |
| Development sequence | Public pages and starter catalogue are confirmed; the next active phase is backend, database, and admin operations | Approved (2026-11-28) |
| About page founder introduction | Identify the founder publicly as Aliyah Merit-gold; describe her founder role, Literary Growth Partner positioning, and founder-supplied experience of more than nine years. Replace the existing generic “Why we exist” section rather than adding another section | Approved (2026-11-27) |
| Initial book research pool | Research approximately 50 independent-book candidates once and preserve the research separately from the public catalogue; only 10 founder-approved books are to be manually populated for initial website testing. Future admin entry should use the prepared research pool | Approved direction (2026-11-27) |
| Author service payments and book submissions | Authors may pay externally for a BBC service they choose to participate in; submitting a book through the future website form itself carries no submission charge. A submitted book remains pending until an administrator reviews and approves it for public listing. Service offerings and pricing remain to be defined; payment never buys editorial selection or a positive review | Approved (2026-11-27) |

## 4. Proposed Brand Palette

The following values are the working palette documented in `DESIGN_SYSTEM.md`. Major changes require founder approval.

| Colour | Hex |
|---|---|
| Burgundy | #8B1E3F |
| Forest Green | #174B40 |
| Warm Ivory | #FFF8EF |
| Soft Rose | #F1DCE2 |
| Copper | #C58A52 |
| Charcoal | #292326 |

## 5. Decisions Still to Be Made

The following items must remain open until the founder explicitly approves a direction.

| Topic | Current status | What must be decided |
|---|---|---|
| Backend provider | Under review | Firebase remains an option, not approved. Whether to use it or another suitable service |
| Database structure | Proposed | Final data model and storage approach |
| Hosting and deployment | Under review | Where the public site and any backend will run |
| Domain name | Open | Final domain and registration |
| Newsletter provider | Open | Provider, costs, and consent workflow |
| Form handling | Open | Secure provider or backend implementation |
| Admin roles | Open | Whether there will be one administrator or multiple roles |
| Author services and pricing | Open | Which services may exist and their terms |
| Paid promotional options | Open | Whether any paid opportunities will be offered and how editorial independence will be protected |
| Reader programmes | Open | Eligibility, application process, privacy, and operating rules |
| Launch catalogue size | Open | Number of books to include at launch |
| Homepage supporting copy | Proposed | Founder approval of any future replacement hero supporting text |
| Analytics | Deferred | Whether analytics are needed and which privacy approach to use |

## 6. Editorial and Trust Rules

These principles guide project decisions:

- Do not invent book details, ratings, review counts, rankings, sales, or reader engagement.
- Record sources and the date information was checked.
- Distinguish verified facts from editorial opinions.
- Do not imply partnerships or endorsements that do not exist.
- Public availability of a book cover, description, or excerpt does not automatically grant reuse permission.
- Use authorised assets and real, verifiable excerpts only when there is an appropriate basis to reproduce them.
- Do not promise authors sales, reviews, ratings, rankings, readers, or guaranteed exposure.
- Payment must not determine editorial selection or the honesty of recommendations.

## 7. How to Add a Decision

When a new project decision is made, record:

1. Date.
2. Topic.
3. Decision and its status.
4. Reason for the decision.
5. Any consequences for design, content, technology, budget, or workflow.

Example:

| Date | Topic | Decision | Status | Reason |
|---|---|---|---|---|
| YYYY-MM-DD | Example topic | Record the agreed decision here | Approved | Brief explanation |

Replace the example with a real decision; do not leave fictional decisions in the register.

## 8. Decision-Making Authority

- The founder makes final project decisions.
- ChatGPT may analyse options, identify risks, and recommend a direction.
- Claude may inspect technical requirements and recommend implementation choices.
- Neither AI should silently turn a proposal into an approved decision.
- Any decision involving spending, accounts, credentials, privacy, legal commitments, or major scope changes requires the founder's explicit approval.

## 9. Keeping This Register Accurate

- Update this file when a meaningful decision is approved or changed.
- Keep unresolved topics visibly open.
- Record significant changes in `CHANGELOG.md`.
- Ensure `PROJECT_STATUS.md` and `NEXT_STEP.md` reflect the latest approved direction.
- If another project document conflicts with this register, flag the conflict rather than guessing which instruction should win.

## 10. Guiding Principle

The repository should make it easy to tell what BBC has decided, what it is considering, and what still requires the founder's approval.


## 11. Backend Workflow Decisions — Founder Approved (2026-11-28)

The founder approved the following operational requirements. These are functional requirements, not approval of a particular backend vendor or implementation technology.

| Topic | Approved requirement |
|---|---|
| Admin access | Dedicated private admin sign-in, recommended route `/admin`; no public admin sign-up. Provision the initial admin account securely during setup. |
| Public accounts | No author or reader account system is implied by the admin login. Public book submissions and newsletter subscriptions use their own forms/workflows. |
| Admin permissions | Backend-enforced authentication and authorisation; never rely on hidden URLs or frontend-only controls. |
| Admin record management | Admin can view, create, edit, approve, disapprove/reject, publish/unpublish, archive, and delete records. Destructive actions require confirmation and a recovery-aware approach. |
| Approval destinations | When approving a book, admin chooses the catalogue collection(s) it belongs in. |
| Combined approval action | During the same approval workflow, admin can also choose to include the book/content in a newsletter. Catalogue placement and newsletter inclusion can be selected together. |
| Newsletter separation | Newsletter inclusion is not sending. Newsletter content must be editable, saved as a draft, and previewable before a separate deliberate send confirmation. |
| Canonical records | One book record may appear in multiple catalogue collections and be referenced in newsletter campaigns; do not create duplicate book records for each placement. |
| Public visibility | Only approved and published catalogue records are visible publicly. Pending, rejected, draft, or unpublished records remain private. |
| Submission fee | Book submission through BBC's website remains free. Separate optional services, if introduced later, are distinct and must not affect editorial selection. |
| Newsletter privacy | Send only to eligible subscribers with appropriate consent; honour unsubscribe requests and suppression. |
| Audit trail | Record significant admin actions and timestamps, including moderation, publishing, deletion, and newsletter sending. |

### 11.1 Approval and publication state

Keep editorial review, catalogue publication, and newsletter campaign state distinct. A suggested lifecycle is:

`Pending Review → Approved (with collection assignment) → Published`

Alternative outcomes include `Rejected/Disapproved`, `Draft`, `Unpublished`, `Archived`, and `Deleted`. Newsletter state is managed independently as `Not included`, `Draft`, `Ready for review`, and `Sent`. Final status names and transitions will be confirmed during schema design.

### 11.2 Still open — do not assume

- Backend/database and hosting provider.
- Newsletter delivery provider.
- Whether additional admin roles are needed beyond the founder's initial administrator account.
- Exact submission fields, file-upload rules, retention periods, and privacy wording.
- Newsletter layout/template, sending limits, and costs.
- Whether reader accounts or reader applications will be introduced later.

Firebase remains a candidate only. Provider selection requires a recommendation and explicit founder approval.


## 12. Admin-Created Posts and Platform Recommendation (2026-11-28)

| Topic | Position | Status |
|---|---|---|
| Admin-created posts | Admin can create, edit, draft, publish, unpublish, and delete posts directly in the dashboard. Admin-created posts do not need to pass through the external submission approval queue again. Draft/published state and audit history still apply. | Approved |
| Content origin | Distinguish admin-authored content from external author submissions so the correct workflow is applied. | Approved |
| Backend recommendation | Supabase (PostgreSQL, Auth, Storage, and Edge Functions where needed) is the recommended backend because BBC has relational links among books, collections, submissions, posts, newsletters, subscribers, and audit records. | Proposed — awaiting founder approval |
| Frontend hosting recommendation | Evaluate Firebase Hosting for the existing static frontend, with Supabase as the backend. Vercel/Netlify are alternatives, not required. | Proposed — awaiting founder approval |
| Cost policy | Do not activate a paid plan, add billing details, or incur charges without explicit founder approval. | Approved |

### 12.1 Technology comparison and decision boundary

Supabase provides a managed PostgreSQL database; Firebase's common database options are Firestore (document/NoSQL) and Realtime Database. Firebase also offers SQL Connect backed by Cloud SQL for PostgreSQL, but that is a different architecture and pricing path from Firestore.

The Supabase recommendation is based on BBC's relational requirements: many-to-many book-to-collection placement, canonical book records reused in newsletters, separate editorial/publication/newsletter states, author submissions, posts, subscriber consent, and audit trails.

A hybrid deployment is possible: Firebase Hosting serves the static HTML/CSS/JS frontend while Supabase supplies database, authentication, storage, and backend functions. Supabase does not require Vercel or Netlify specifically. Provider selection and billing remain subject to explicit founder approval.


## 13. Founder-Approved Backend Architecture and Phase 1 Start (2026-11-28)

| Decision | Approved position |
|---|---|
| Backend | Supabase with PostgreSQL |
| Frontend hosting | Firebase Hosting for the existing static website |
| Frontend stack | Retain HTML5, Bootstrap 5, Vanilla JavaScript, and custom CSS |
| Newsletter scope | Defer subscriber management, campaign editor, and email delivery to a separate later phase |
| Phase 1 priority | Core database, secure admin access, books/collections, author submissions, admin-created posts, and audit history |
| Billing | No paid plan, billing method, or charge without explicit founder approval |
| Main branch | No merge to `main` without explicit founder approval |

The first version-controlled schema migration is `supabase/migrations/202611280001_initial_core_schema.sql`. It is not yet applied to a remote Supabase project. The schema README documents the migration boundary and secure setup.

The newsletter is a future distinct workflow. Do not build newsletter campaign or delivery features during Phase 1. Keep the core data model extensible for later integration.

## 14. Author Submission and Transparency Workflow (2026-11-28)

**Founder-approved product decision**

- The public book submission form must remain concise: author name or pen name, email, book cover, book title, synopsis, genre, direct publication/reading link, optional author website/social link, and optional private note to BBC.
- ISBN, publisher, word count, lengthy author biography, and other publication details are not required in the initial form.
- The form offers explicit consent for a free author account invitation. The author must accept the invitation and complete account setup before the dashboard is activated.
- One author account is associated with one author profile and can track multiple submissions and books.
- Authors complete or update their biography, website, and social links after account activation.
- The author dashboard shows submission status, publication state, public BBC book page links, external publication links, and author-visible status history.
- Authors can see when a book is approved, published, unpublished, archived, or removed. Private BBC admin notes remain hidden.
- The optional author note is private to BBC and stored separately from administrator notes.
- BBC remains a discovery platform: book detail pages link outward to the author's chosen publication/reading page. No BBC reading, comment, or chat system is planned.
- Email notifications may be used for invitations and important status changes; the dashboard remains the authoritative status record.
- No public submissions may be accepted until CAPTCHA, email invitation delivery, storage, and security configuration are complete.


## 15. Admin Catalogue, Cover Rights and Club Journal (2026-11-29)

- Simplify the normal Add/Edit Book form. Do not ask admins for cover source URL, cover credit, book/source URL, source name, or book information/detail source URL. Keep those legacy provenance columns in the database for historical traceability only.
- The admin book form uses a cover file upload, an internal cover permission status, and a private note recording the permission/licence/public-domain basis. The URL slug is generated automatically.
- Uploaded covers remain in private storage until permission evidence is recorded and an administrator publishes the book. Only then is the image copied to the public cover bucket and made available to public pages.
- Import the founder-curated JSON catalogue into Supabase as approved but unpublished records. Do not publish these records automatically: existing cover rights remain unverified until checked.
- Homepage, Explore, and book-detail pages read published records from Supabase and merge them with the existing curated JSON catalogue so the current public catalogue remains available while records are reviewed and migrated.
- The author submission invitation should be the third content section on the For Authors page, immediately after the introduction and principles.
- Admin-created posts are published to the public Club Journal page. Draft, unpublished, archived, and deleted posts are not publicly displayed.



## Newsletter provider and management model — 2026-12-01

**Status: Founder-approved**

- Provider: GetResponse.
- Management model: Hybrid — BBC owns and manages subscriber records in Supabase and exports eligible active subscribers as CSV; GetResponse manages newsletter campaign creation, delivery and reporting.
- Keep newsletter consent separate from author account/submission consent.
- Require clear opt-in, double confirmation, safe unsubscribe and suppression reconciliation before each manual import/export.
- Existing Gmail SMTP remains for Supabase Auth/account messages. Resend is not part of the approved initial newsletter plan.
- No BBC campaign editor/sender in the first release.
- No paid plan purchase or campaign send without founder approval.

See `docs/NEWSLETTER_AND_GOOGLE_SEARCH_MILESTONES.md` for the full implementation requirements.
