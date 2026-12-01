## 2026-11-29 — Author, Submission and Post Workflows

### Added
- Added author profile creation and editing.
- Added external-submission review: search/filter, mark in review, private admin notes, approve/reject, and transactional conversion of approved submissions into canonical unpublished book records with collection assignments.
- Submission conversion does not treat the submitter's email as the author's email.
- Added admin-authored post management: draft creation/editing, publish/unpublish, archive, soft-delete and restore. The post `origin` remains `admin_created`, separate from external submissions.
- Added database audit triggers for author and post changes and confirmed submission/book/collection audit triggers are installed.
- Hardened the submission approval endpoint: public RPC wrapper runs as invoker; privileged transactional logic is held in the private schema. Admin membership reads are self-only and owner membership writes are separated by operation.
- Supabase security advisor now reports only the known leaked-password protection plan limitation. The OTP-expiry warning is no longer present after the founder's settings adjustment.

### Verification and boundaries
- Migrations applied successfully to the development project.
- Confirmed the post audit trigger is installed and the database has zero books, submissions, authors, posts or audit events at this point.
- No public catalogue data has been imported. No Firebase Hosting deployment or merge to `main`.

### Next
- Add audit-history UI, test all admin workflows in browser, then integrate the public catalogue with Supabase.

---

## 2026-11-29 — Admin Book Catalogue Workflow

### Added
- Added an admin book catalogue manager to the private dashboard: create and edit records, search and filter, assign one or more editorial collections, approve or reject, publish or unpublish, archive, soft-delete and restore.
- Added a database publication guard: a book cannot be published unless it is approved, not deleted, and its cover rights status is permission-granted, licensed, or public-domain.
- Added database audit triggers for book creation/updates/deletion, review/publication status changes, and collection assignments/removals.
- Added migration `202611290002_book_workflow_audit.sql` and applied it to the Supabase development project.
- Founder confirmed successful login and admin-page access. Founder adjusted OTP expiry; leaked-password protection is unavailable on the current plan and remains a documented plan limitation.

### Verification and boundaries
- Confirmed development database contains the five seeded editorial collections and currently has zero book records; curated catalogue import has not been performed.
- Database migration application returned success.
- Browser end-to-end testing of create/edit/approve/publish and public visibility remains outstanding.
- No public deployment or merge to `main`.

### Next
- Build author and external-submission review, followed by admin-authored posts. Newsletter remains a separate later phase.

---

## 2026-11-29 — Admin Authentication Foundation

### Added
- Created a private `admin/index.html` sign-in route using Supabase Auth email/password login.
- Added BBC role verification against `public.admin_members`; the browser checks membership after authentication and rejects accounts without an allowed BBC role.
- Added sign-out, password-recovery request, session restoration, and a first dashboard shell with live counts for books, pending submissions, posts, and authors.
- Added a self-row SELECT policy for `admin_members`; administrators can read only their own membership record.
- Added a responsive admin stylesheet and a browser client configured with the Supabase publishable key only. No secret/service-role key is included.
- Committed the corresponding RLS migration and updated project handoff/status documents.

### Verification
- Confirmed the self-membership RLS policy exists in the connected development database.
- Confirmed the founder's BBC role remains `owner`.
- Latest Supabase security advisor check reports two Auth configuration warnings: OTP expiry exceeds one hour and leaked-password protection is disabled.
- Browser-based login and visual testing still need to be performed by the founder after pulling the branch. The admin page is not deployed.

### Next
- Complete security settings review and test sign-in, then implement actual book, submission, author, and post management workflows.
- Newsletter/subscriber tools remain deferred to the separate later phase.

---

### 2026-11-28 — Admin-Authored Posts and Backend Recommendation

**Approved requirements**
- Admin can create, edit, save, publish, unpublish, and delete posts directly in the admin dashboard.
- Admin-created posts do not need a second approval or enter the external author-submission approval queue. Draft/published state and audit history still apply.
- Content origin must distinguish admin-authored content from external submissions.

**Proposed architecture — awaiting founder approval**
- Supabase is the leading backend recommendation because PostgreSQL fits BBC's relational catalogue, collections, submissions, newsletter campaigns, subscriber consent, and audit requirements.
- Firebase Hosting can host the existing static frontend while Supabase provides backend services; Vercel/Netlify are optional alternatives, not compulsory.
- Documented current pricing/free-tier considerations and security implications. No paid service or account has been activated.

**Next**
- Founder decides whether to approve the Supabase + Firebase Hosting recommendation before provider-specific implementation.

---

# Better Book Club — Changelog


## 2026-11-30 — Admin-to-public catalogue and publishing fixes

### Confirmed findings
- Static catalogue JSON was being merged back into the public catalogue after its matching Supabase book was unpublished, archived, or soft-deleted. This resurrected records on public pages even though the database status and RLS rules were correct.
- The standalone collection hero was styled with a gradient only and had no photographic background.
- The submission approval RPC did not attach the author's private uploaded cover to the converted book. As a result, the admin publish flow had no cover path to send to `publish-book-cover`; the database publication guard also correctly required verified rights evidence and a public cover URL.

### Changed on Task 003
- Connected public pages now use the RLS-filtered live Supabase catalogue as their source of truth; static JSON is only a fallback when no Supabase client is available. Direct book-detail pages also fail closed for books that are not currently public.
- Restored a photographic collection hero background.
- Submission approval now copies an uploaded submission cover into the new book's private review bucket while retaining the original submission object.
- Added a deliberate recovery control for existing converted books whose original submission cover was not attached.
- Admin book updates now verify a returned row and guide Publish clicks into the editor when requirements are missing.
- Added an Unpublished filter; replacing a published book's cover automatically takes it offline and resets cover rights to unverified until the new image is reviewed.

### Verification and boundaries
- JavaScript syntax parsing passed for the updated public catalogue, admin book and submission scripts, and related collection/admin scripts.
- Static checks confirmed the collection hero image URL, submission-cover transfer, recovery control, and live-catalogue authoritative behaviour.
- Live database records, submissions, covers and storage objects were not modified. No Edge Function was redeployed, no Firebase Hosting deployment occurred, and no merge to `main` was performed.
- Founder browser regression testing remains required, especially for the full book lifecycle and public visibility after each action.


## 2026-11-28 — Backend and Admin Workflow Requirements Approved

### Approved by founder

- Moved the active project phase to Stage B: backend, database, and admin operations, following confirmation of the public pages and starter catalogue.
- Admin access will use a private sign-in route (recommended `/admin`); there will be no public admin sign-up page. The initial administrator account will be provisioned securely.
- Admin must be able to view, edit, approve, disapprove/reject, publish/unpublish, archive, and delete submissions/catalogue records, with confirmation and recovery-aware safeguards for deletion.
- Book approval must include selecting one or more catalogue collections.
- During the same approval workflow, admin may also choose newsletter inclusion.
- Newsletter inclusion is separate from sending. Admin must be able to edit and save newsletter drafts, preview the complete newsletter, review eligible recipients, and deliberately confirm sending.
- One canonical book record can be used across multiple catalogue collections and newsletter campaigns.
- Public book submissions remain free and pending until admin review; payment for any separate service does not guarantee selection or publication.

### Changed

- Updated `TECHNICAL_ARCHITECTURE.md`, `WEBSITE_SPECIFICATION.md`, `DECISIONS.md`, `PROJECT_STATUS.md`, `NEXT_STEP.md`, and `README.md` to record the approved workflow and correct the project phase.
- Backend/database/hosting and newsletter provider remain undecided. Firebase remains a candidate only.

### Next

Prepare a backend architecture and provider recommendation, data model, and end-to-end workflow plan for founder approval before provider-specific implementation.

---

## 2026-11-28 — Homepage Featured Books Preview Connected

### Changed

- Replaced the homepage's empty Featured Books placeholder with a live five-book cover preview sourced from `data/books.json`.
- Added `assets/js/home-featured.js`; homepage and Explore Books now share the same founder-approved catalogue data.
- Added responsive cover-first presentation and links from each cover to its book details reference.
- Updated the project handoff notes to make founder local review the next action.

### Verification and limitations

- Source-level checks confirm the homepage loads the new script and the preview filters the same `featured` records as the Explore Books page.
- No live browser/device visual QA was performed by ChatGPT. Founder should pull the branch and review locally.
- Cover images are remotely hosted by third-party author, retailer, bookseller or book-information pages. Credits/source links are present; confirm display permission with rights holders before production launch.
- Changes remain on `task-003/immersive-homepage-redesign`; `main` is untouched.

---

## 2026-11-28 — Book Cover Catalogue Correction

### Changed

- Reworked the public Explore Books cards so each book cover is the primary visual, followed by title, author, publication date, genre and series details.
- Added cover-image source and edition-reference links for all 10 founder-approved starter titles.
- Kept the 10-book public catalogue separate from the internal research pool.
- Added responsive cover-led layouts for desktop, tablet and mobile.

### Verification and limitations

- Confirmed all 10 catalogue records include a cover image URL and a source/edition reference URL.
- Cover images are remotely hosted by the cited author, retailer, bookseller or book-information source; they are not copied into the repository. Source links are included on each card. Display permission and hotlink availability should be confirmed with the relevant rights holder before production launch; attribution alone does not grant image rights.
- Source-level checks only. No live browser/device visual QA was performed by ChatGPT.
- Changes are on `task-003/immersive-homepage-redesign`; `main` has not been changed.

### Next

Connect the homepage Featured Books preview to the same cover-led catalogue.

---

## 2026-11-28 — Initial Public Book Catalogue Added

### Changed

- Added 10 researched titles to `data/books.json` with author names, first-publication dates, genres, Goodreads source links and verified author websites where available.
- Added series-position notes where a title is part of a larger series or shared universe.
- Kept the catalogue text-and-link only: no third-party cover images are copied, stored or hotlinked.
- Updated the Explore Books renderer to display linked text cards without requiring a local cover image or a BBC-hosted individual book page.
- Added matching responsive card styling.

### Verification and limitations

- Publication dates were checked against the individual Goodreads book records; rating counts are not displayed because they change over time and are not needed for the public catalogue.
- Goodreads links are bibliographic references, not a claim that Goodreads endorses BBC.
- Some selections are later entries in a series; this is disclosed in the series note.
- Source-level review only. No live browser/device visual QA was performed by ChatGPT.
- Changes are on `task-003/immersive-homepage-redesign`; `main` has not been changed.

### Next

Connect the homepage Featured Books preview to the approved catalogue, then move on to the next project priority.

---

## 2026-11-27 — About Page Founder Introduction and Purpose Refinement

### Changed

- Replaced the existing generic “Why we exist” section with a combined founder introduction and clearer explanation of why Better Book Club was created; no additional page section was added.
- Identified the founder as Aliyah Merit-gold and used the founder-supplied description “Literary Growth Partner” and experience of more than nine years in the book space.
- Explained the author challenges BBC aims to address: discoverability, genuine reader engagement and honest feedback, alongside the reader-facing purpose of thoughtful book discovery.
- Clarified that newsletters are an intended communication channel as it becomes available, not a currently active subscription service.
- Updated page metadata to reflect the founder introduction.

### Verification

- Confirmed the revised founder and purpose copy is present in `pages/about.html`, the former generic section copy is gone, and the existing section structure is retained.
- Source-level checks only; founder visual review is pending. No claim of browser visual testing.

### Next

- Founder reviews the updated About page.
- Begin the one-time research of approximately 50 independent-book candidates; preserve the candidate pool separately from the 10-book public starter catalogue.

---

## 2026-11-27 — For Authors Review Refinements

### Changed

- Confirmed the hero already uses a full-bleed photographic background with a dark readability overlay; no missing hero image needed to be added.
- Kept all existing For Authors sections and FAQ, while reducing vertical section spacing and hero height to make the page less scroll-heavy.
- Clarified that submitting a book through the future website form carries no submission fee; any separate author service payment is handled outside the website, and submissions await administrator review before public listing.
- Kept the submission area as an explicitly unavailable placeholder until the future form and backend are implemented.

### Testing

- Source-level review confirmed the hero background image URL, all eight page sections, and the non-functional submission placeholder remain present. Visual browser review is still pending.

## 2026-11-27 — Author Service and Delivery Sequence Clarified

### Founder direction

- Author payments, where applicable, relate to a BBC service the author chooses to participate in and are handled outside the website; the act of submitting a book through the future website form itself carries no submission charge.
- A submitted book remains pending until an administrator reviews it and approves it for public listing. Payment does not guarantee editorial selection, a feature, a reader match, or a positive review. Specific service offerings, scopes and prices remain to be defined.
- Confirmed delivery order: finish the public page designs, then populate the approved book catalogue and create individual book pages, then work on the admin dashboard, database and backend.

### Documentation

- Updated the decisions register, project status and next-step roadmap to reflect the founder’s clarification.
- The admin dashboard, database and backend remain planned work and have not been implemented.

## 2026-11-27 — For Authors Page Implemented

### Added

- Replaced the For Authors placeholder with an editorial page explaining BBC's independent book discovery, consideration process, author expectations, copyright principles and honest-feedback standards.
- Clarified that the website submission route is not yet available and that future requirements and applicable terms will be stated clearly.
- Added FAQs covering selection, fees, reader matching, reviews and manuscript handling.
- Added responsive page-specific styling consistent with the immersive editorial design used across the public pages.

### Content safeguards

- Used the founder-provided Better Book Club strategy record and the repository's author and reader policies as the content basis.
- Did not advertise unapproved paid services, promise selection or reader matches, invite manuscript uploads, invent contact details, or add a non-functional form.

### Testing

- Static source review is in progress; founder visual review is pending. Real-browser and physical-device testing has not been performed by ChatGPT.

### Next

Founder reviews `pages/authors.html` on `task-003/immersive-homepage-redesign`. Refine if requested, then implement For Readers.

---

## 2026-11-27 — Homepage Discovery Principle Clarified

### Founder direction

- The homepage should function as a discovery gateway, not only as content to read.
- Featured Books should visibly preview actual approved books on the homepage itself, so visitors immediately see that BBC features books without first navigating to Explore Books.
- Worth Discovering should create curiosity and encourage visitors to click through, without suggesting a popularity ranking.
- Preserve the existing homepage direction; use this principle when reviewing the homepage and integrating the approved catalogue later. Keep honest empty states until real approved books and authorised covers are available.

### Documentation

- Added the principle to `DECISIONS.md` and `WEBSITE_SPECIFICATION.md`.

---

## 2026-11-27 — Public Page-First Development Sequence Confirmed

### Founder decision

- Complete the designs for all public pages (Homepage, About, Explore Books, For Authors, For Readers and Contact) before adding the book catalogue.
- Review the complete site for consistency, responsive behaviour, accessibility and navigation after the page designs are complete.
- Add founder-approved books, authorised covers and individual book pages afterwards, then connect relevant book previews across the Homepage and Explore Books page.
- The founder reviewed the Explore Books page positively and confirmed that it is working as expected.

### Documentation

- Recorded the approved sequence in `DECISIONS.md`.
- Updated `PROJECT_STATUS.md` to reflect the founder's positive review of Explore Books.
- Updated `NEXT_STEP.md` so the next implementation work is For Authors, For Readers and Contact, followed by site-wide review and then catalogue population.

---

## 2026-11-27 — Explore Books Page and Editorial Copy Review

### Added

- Replaced the Explore Books placeholder with an editorial catalogue page containing Featured Books, Recommended Books, Worth Discovering, Coming Soon, and Past Features collections.
- Added responsive Explore Books styling, collection jump links, and intentional empty states for collections with no approved titles.
- Added an initially empty `data/books.json` catalogue and a small frontend renderer that displays approved entries when they are added.

### Changed

- Refined one Homepage sentence so it does not imply that public book discussions or comments are available.
- Reviewed the founder-provided Ghost chat record alongside the website specification, book selection criteria, content guidelines, design system, and master blueprint. No About page rewrite was needed.

### Testing

- Checked the Explore page's internal collection links and matching section IDs, shared navigation destinations, metadata, data-file path, and empty-catalogue behaviour by static inspection.\n- Checked the Explore catalogue renderer's JavaScript syntax.
- Confirmed that no fake book entries, covers, ratings, feature dates, search controls, or non-functional forms were added.
- Real-browser and physical-device visual testing has not yet been performed.

### Next

Founder reviews the Explore Books page. Continue with For Authors, For Readers, and Contact one page at a time.

---

# Better Book Club — Changelog

## 2026-11-27 — About Page Implementation

### Added

- Replaced the About page placeholder with an editorial page covering BBC's purpose, why it exists, independent book discovery and selection, editorial values, and pathways for readers and authors.
- Added responsive page-specific styling while reusing the existing homepage design system, navigation, footer, typography and motion behaviour.

### Testing

- Checked page structure, navigation destinations, in-page anchor targets, responsive CSS breakpoints, reduced-motion support, and the existing reveal observer.
- Confirmed the page does not introduce a non-functional submission form or an unapproved contact address.
- Founder review and real-browser visual review of the About page are still pending.

### Next

Founder reviews the About page. After refinements and acceptance, implement Explore Books, then For Authors, For Readers and Contact, one page at a time.

---

This document records significant changes to the Better Book Club project.

It provides a history of project planning, documentation, design decisions, implementation, testing, and releases.

## 2026-11-27 — Task 001 Homepage Completion

### Added

- Completed the homepage section flow: Featured Books, Explore Books, Worth Discovering, Coming Soon, reader opportunities, author opportunities, About BBC, and a clearly inactive newsletter placeholder.
- Added responsive styling for the new homepage content and opportunity panels.

### Changed

- Updated the homepage hero headline to the founder-approved “Discover Stories Worth Your Time.”
- Changed the secondary hero action to “For authors” and linked it to the existing author page.
- Used “Worth Discovering” for the editorial noteworthy-books section; the section explicitly avoids implying a popularity ranking.
- Updated the decisions register, website specification, README, project status, and next-step instructions to reflect the approved decisions and actual repository state.

### Testing

- Reviewed homepage markup, internal page destinations, semantic section headings, and responsive CSS changes.
- Automated browser/device testing has not yet been performed; founder review and real-browser/mobile checks remain outstanding.

### Next

Founder reviews `task-001/homepage-completion`. Merge into `main` only after approval.

---

## Changelog Format

Each entry should include:

- Date.
- Development stage or version, where applicable.
- What was added, changed, fixed, or removed.
- Why the change was made, when useful.

Use these categories:

- **Added** — new documents, features, or functionality.
- **Changed** — modifications to existing work.
- **Fixed** — corrections to errors or problems.
- **Removed** — items intentionally removed.
- **Approved** — important decisions approved by the founder.

---

## 2026-11-27 — Foundation Skeleton and Documentation Corrections

### Approved

Founder-approved on 2026-11-27 (recorded in `DECISIONS.md`): frontend stack; keep repository structure; individual static book pages; main navigation; backend-free Foundation Skeleton as the first task. Firebase remains an option, not approved.

### Added

- `index.html` and placeholder pages `pages/explore.html`, `authors.html`, `readers.html`, `about.html`, `contact.html`.
- `.gitignore` (secrets, private submissions and manuscripts, dependencies, logs, OS and editor files).
- `assets/css/bbc.css` (brand colour variables, typography, layout) and `assets/js/main.js` (footer year, current-page link).
- Empty folders for `assets/images/logo`, `books`, `general`, and `pages/books` (with `.gitkeep`).
- Logo placeholder in the header. The original logo has not been added.

### Changed

- `AI_HANDOFF_PROMPT.md`: removed duplicated sections 10–11 and the duplicate copy of section 9.
- `BBC_MASTER_BLUEPRINT.md`: Firebase described as a candidate; navigation harmonised; MVP split into Stage A (frontend) and Stage B (operational).
- `DESIGN_SYSTEM.md`, `TECHNICAL_ARCHITECTURE.md`, `DECISIONS.md`, `README.md`, `PROJECT_STATUS.md`, `NEXT_STEP.md` updated to match.

### Testing

Checked with scripts: HTML structure, internal links, JavaScript syntax, contrast ratios, and page behaviour in a headless browser without Bootstrap. The founder reported testing navigation between pages in VS Code, and ChatGPT reviewed the ZIP. Not yet tested in real browsers or on a phone. Bootstrap loads from a CDN, which could not be tested offline.

### Next

Founder commits to GitHub, then supplies the logo.

---

## 2026-11-26 — Project Foundation Completed

### Added

Created the initial project documentation foundation:

- `README.md`
- `BBC_MASTER_BLUEPRINT.md`
- `BOOK_SELECTION_CRITERIA.md`
- `DESIGN_SYSTEM.md`
- `TECHNICAL_ARCHITECTURE.md`
- `DECISIONS.md`
- `AI_WORKFLOW.md`
- `PROJECT_STATUS.md`
- `NEXT_STEP.md`
- `CHANGELOG.md`
- `CONTENT_GUIDELINES.md`
- `AUTHOR_AND_READER_POLICIES.md`
- `TESTING_AND_DEPLOYMENT.md`

### Established

Documented the following project areas:

- BBC's vision and objectives.
- Independent book discovery and selection.
- Brand identity and design direction.
- Preferred frontend technology.
- Proposed technical architecture.
- Decision-making and approval process.
- ChatGPT, Claude, and founder responsibilities.
- AI-assisted development workflow.
- Editorial and content standards.
- Author and reader participation principles.
- Testing, security, and deployment expectations.

### Approved Direction

Established the GitHub repository as the shared project reference.

Defined the founder as the final decision-maker for project scope, major technical choices, editorial approval, and operational decisions.

### Changed

Updated the project documentation to reflect the completion of the initial documentation stage.

Improved the README, project status, and next-step instructions to prepare for repository inspection.

### Next

Proceed to repository inspection and technical assessment with Claude.

Website implementation should begin only after the initial inspection and review of its findings.

---

### 2026-11-27 — For Authors Hero Image Fix

**Fixed**
- Replaced the For Authors hero background image URL with the same image URL already used successfully by the About page, keeping the existing overlay, layout, and responsive styling unchanged.
- No other page content or design was changed.

### 2026-11-27 — For Readers Page Implementation

**Added**
- Replaced the For Readers placeholder with an immersive, responsive editorial page introducing BBC's reader community, its participation principles, and planned Founding Readers, Beta Reading, and ARC opportunity areas.
- Clearly marked all reader opportunities as planned and not open for applications; included honest participation expectations, FAQs, and links to Explore Books and About.
- Kept applications and programme operations inactive because eligibility, detailed rules, privacy arrangements, and Stage B form handling are not yet ready.

**Next**
- Founder reviews the For Readers page; Contact remains the next public page to implement.

### 2026-11-27 — Contact Page Implementation

**Added**
- Replaced the Contact placeholder with an editorial-style page introducing contact routes and four clear enquiry pathways: author enquiries, reader opportunities, book information, and content/copyright questions.
- Linked each pathway to relevant existing BBC information pages so visitors have a useful next step without pretending to submit a message.
- Added a clear notice that direct contact details and message handling are not published yet; explicitly states that no enquiry is submitted from this page.
- Added responsive contact-specific styling consistent with the existing public pages and retained shared navigation and footer.

**Testing**
- Source-level checks are being performed for page structure, anchors, internal destinations, metadata, responsive breakpoints, and the absence of a non-functional form. No browser visual test has been performed by ChatGPT.

**Next**
- Founder reviews Contact. Once approved, cross-check all public pages before beginning the book catalogue.

## Future Entries

Add new entries below whenever meaningful project changes occur.

Use this format:

### YYYY-MM-DD — Short Description

**Added**
- Describe what was added.

**Changed**
- Describe what was changed.

**Fixed**
- Describe what was corrected.

**Approved**
- Record any important founder-approved decision.

**Next**
- Identify the next relevant action.

---

## Changelog Rules

- Record actual changes, not planned work as completed.
- Keep entries in reverse chronological order, with the newest entry first.
- Do not invent dates or implementation results.
- Record major decisions and milestones.
- Keep the changelog consistent with `PROJECT_STATUS.md` and `DECISIONS.md`.


### 2026-11-28 — Phase 1 Backend Foundation Started

**Approved**
- Founder approved Supabase PostgreSQL as BBC's backend and Firebase Hosting for the existing static website.
- Newsletter subscriber management, campaign editing, and email delivery are deferred to a separate future phase to keep the current work focused.

**Added**
- Added the initial Supabase core schema migration for admin membership, authors, books, collections, book/collection assignments, author submissions, posts, audit history, workflow states, indexes, timestamp triggers, and initial Row Level Security policies.
- Added `supabase/README.md` documenting setup, safe owner-admin provisioning, migration usage, and current implementation boundaries.

**Not yet done**
- The migration has not been applied to a live Supabase project.
- No Supabase or Firebase project has been provisioned.
- Admin authentication, dashboard, public submission intake, catalogue integration, and hosting deployment remain future milestones.
- No paid services or billing have been activated.

**Next**
- Set up a founder-owned Supabase development project, review/apply the migration, and verify RLS before building admin authentication and dashboard features.

### 2026-11-28 — Author Portal Foundation and Submission Workflow

**Approved**
- Founder approved the concise book submission form, invitation-based author accounts, one account per author with multiple books, self-service profile completion, and a transparent author dashboard.
- Confirmed BBC remains a discovery platform; readers visit the external publication/reading link from the BBC book detail page. No internal reading, comments, or chat.

**Added**
- Added author account ownership to author profiles, author-owned submission/book read policies, and a private author-visible status-history table with database triggers for submission and publication changes.
- Added private Supabase Storage for submitted book covers; only BBC administrators can create signed cover previews.
- Added the public submission form UI, author portal UI, and a server-side submission Edge Function source file. The function requires Cloudflare Turnstile verification and configured site/email settings before accepting submissions.
- Added optional author-note storage separately from private administrator notes, and explicit account-creation consent timestamp.
- Added external publication/reading URL to canonical book records and the admin book editor; the book detail CTA directs readers to the publication page.
- Updated submission review to show private cover previews and the author's private note.

**Verified**
- Three author portal/submission migrations were applied to the development Supabase project.
- Schema columns and private storage bucket were confirmed. Supabase Security Advisor still reports only the previously known leaked-password-protection plan limitation.
- No Edge Function was deployed, no public submission was accepted, no author account was created, and no production deployment or merge to main occurred.
- No browser end-to-end QA has been performed.

**Next**
- Configure Turnstile site/secret keys, the correct BBC site URL and Auth redirect URL, and reliable transactional email delivery.
- Deploy and test the submission Edge Function; complete author invitation acceptance, profile, multi-book dashboard, and status-history tests.
- Connect homepage, Explore and book detail pages to the approved/published Supabase catalogue while retaining the existing curated catalogue until its records are migrated.
- Ensure submitted cover rights are cleared before any cover is made public.


### 2026-11-29 — Catalogue Connection, Cover Rights and Club Journal

- Simplified the Add/Edit Book form: removed manual source/provenance URL and cover-credit fields; slug is now generated automatically.
- Added private cover upload, internal permission evidence, private previews, a dedicated public cover bucket, and an admin-only cover-promotion Edge Function.
- Added a database publication guard requiring approval, a cleared rights status, internal rights evidence, a public cover URL, and a non-deleted record.
- Imported all 13 founder-curated catalogue books and 10 author profiles into Supabase. The records are approved but unpublished; cover rights remain unverified.
- Connected homepage, Explore and book-detail pages to published Supabase records, merging database records with the existing JSON catalogue until the curated covers have been cleared and published.
- Created the public Club Journal page and connected it to published admin posts. Added Journal links to site navigation/footer and an admin shortcut.
- Moved the book-submission invitation into the third content section of the For Authors page.
- Verified JavaScript syntax for catalogue, journal, admin books, homepage, Explore and book detail scripts. Verified cover buckets and imported record counts.
- Deployed the publish-book-cover Edge Function. The public submission function remains undeployed pending Turnstile and email setup.
- No browser end-to-end QA, production deployment, or merge to main has occurred.



### 2026-11-29 — Collection Catalogues, Confirmation Dialog and Contact Refinements

- Replaced the placeholder Discord community invite with a direct link to the founder's Discord profile for private messages; removed the unused invite configuration scripts.
- Added collection-assignment metadata to the public catalogue adapter and newest-first sorting for live collection additions.
- Added collection assignment metadata and live-first overrides for matching catalogue records while preserving the curated JSON baseline during the cover-rights transition.
- Homepage Featured and Worth Discovering shelves retain their exact five- and four-book limits.
- Explore now caps every collection preview at five cards and routes “See more” links and the secondary collection navigation to dedicated catalogue pages.
- Added standalone pages for all five collections, with an initial twelve-card batch and progressive Load more behaviour.
- Added a reusable accessible confirmation dialog and replaced native JavaScript confirmation calls across admin book, submission, and journal actions.
- Added a free-to-use Unsplash photograph to the Club Journal hero with layered contrast treatment and a photo-credit link.
- Updated AI workflow and continuity documentation for direct ChatGPT implementation; refreshed project status and next steps.
- Static HTML link/anchor, button-type, image-alt, external-link, h1, and JavaScript native-dialog checks passed.
- Browser/visual QA remains pending. No production deployment or merge to main occurred.


- Redesigned the admin sign-in and workspace layout: replaced the fixed two-column left-content/right-image split with a compact full-width photographic masthead, centered sign-in panel, and wide responsive admin workspace. The image remains as a restrained secondary visual rather than occupying half the page. Existing admin sections and scripts are preserved; browser visual review remains pending.


## 2026-11-30 — Founder review and catalogue lifecycle fix

- Founder completed the consolidated review of public design, author submission UI/core flow, reader/contact forms, admin layout, production Turnstile hostname and privacy wording.
- Investigated the reported publish failure using live Supabase logs and read-only database inspection. `publish-book-cover` returned HTTP 403 even though the founder's authenticated user was present in `admin_members` as owner.
- Root cause: the live `service_role` lacked SELECT on `public.admin_members` and SELECT/UPDATE on `public.books`, preventing the Edge Function from verifying admin membership and promoting the cover.
- Added `supabase/migrations/20261130113000_grant_book_cover_publishing_privileges.sql` with least-privilege grants to the server-only `service_role`. Migration committed to Task 003 branch but not applied to live Supabase; explicit approval is required before applying.
- Updated admin book actions so archived books show Unarchive; unarchive returns them to unpublished. Restore, unpublish, archive, unarchive and delete verify the returned database state before displaying success.
- No live database grants, records, submissions, covers, or storage objects were changed. Browser lifecycle regression remains pending after migration approval/application.


## 2026-11-30 — Archive means Past Features

Separated the catalogue lifecycle actions. Archive now keeps books publicly published, moves them into the Past Features collection, removes them from the active Featured collection, and preserves other collection assignments. Unpublish remains the action that removes a book from all public visibility. Unarchive removes the Past Features assignment while keeping the book published. Updated admin filters and visibility labels to use the archive timestamp.


## 2026-11-30 — Author invitation workflow

- Changed the author-account checkbox from mandatory to optional; book submissions no longer depend on account creation consent.
- Added private invitation tracking with status, timestamps, attempts, and failure reason.
- Added server-side admin invitation and invitation-claim Edge Functions.
- Author portal now verifies a linked author profile before showing dashboard content; an admin session alone is insufficient.
- Automatic and manual invitations remain disabled pending controlled email-delivery testing.

- Deployed invitation Edge Functions to Supabase: `submit-book` v10, `invite-author` v6, and `claim-author-account` v2. Automatic invitations are opt-in only; admin fallback requires recorded consent and supports resend.

- Added allowlisted test-only delivery mode so the founder can test a single personal inbox without enabling invitations for all authors. Latest deployed versions: `submit-book` v10, `invite-author` v6, `claim-author-account` v2. Global invitation sending remains disabled pending the controlled test.


## 2026-11-30 — Author onboarding and email retry corrections

- Captured Supabase Auth email action type before client URL processing so invitation and recovery links render the correct dedicated form.
- Added read-only invited email/name fields, password confirmation, secure invitation claim, and sign-in after account creation.
- Separated password recovery from invitation acceptance; recovery now updates and confirms a new password, then returns the user to sign in.
- Added an author submission success card with different next steps for opt-in and no-account submissions.
- Removed the server-side requirement that every author accept account creation consent before a book can be submitted.
- Replaced the unsupported signup-resend approach with a one-time magic-link request for an existing invited account; updated admin labels and honest delivery messaging.
- Added `docs/AUTHOR_EMAIL_TEMPLATES.md` for the hosted Supabase Invite, Magic Link, and Recovery email templates.
- Browser JavaScript syntax checks passed. Edge Function changes are branch-only and not deployed; Firebase Hosting and main remain untouched.


## 2026-11-30 — Protect one-time auth links

- Reviewed Supabase Auth logs after invitation/recovery tests. Repeated `One-time token not found` responses indicate one-time verification links are being consumed before the intended page flow completes; a password recovery request also hit the 60-second email rate limit (HTTP 429).
- Added a non-redirecting secure link gate on the author portal. It displays a Continue button and copyable verification URL, so email scanners can preview the page without automatically consuming the token.
- Updated the email-template guide to use fragment-based `{{ .RedirectTo }}#confirmation_url={{ .ConfirmationURL }}` links. Hosted Supabase templates still require a manual dashboard update.


## 2026-11-30 — Deploy author onboarding Edge Function fixes

- Deployed `submit-book` v14 to Supabase: account creation consent is optional while invitation sending remains restricted by the configured test allowlist until global enablement is approved.
- Deployed `invite-author` v10 to Supabase: existing invitation retries request a fresh one-time magic link; stuck pending invitations can be retried; response messaging distinguishes Auth request acceptance from inbox delivery.
- Verified both functions are ACTIVE with their existing JWT verification settings. No other Edge Functions, Firebase Hosting, or main branch were changed.
- Frontend branch changes and hosted Supabase email-template updates are still pending before end-to-end testing.


## 2026-11-30 — Author submission session/email mismatch
- Fixed `assets/js/submit-book.js` so the submission form only sends the active Supabase bearer token when the signed-in account email matches the email entered for the submission (case-insensitive, trimmed).
- When the form email differs, the request follows the unauthenticated author invitation flow instead of failing with “Please sign in with the verified email address you are submitting from.” Existing author profiles linked to an account remain protected by the Edge Function's server-side check.
- This frontend correction is committed to `task-003/immersive-homepage-redesign`; it is not live on Firebase Hosting until the frontend is deployed. The deployed `submit-book` Edge Function remains v14; no Edge Function deployment or invitation setting change was made as part of this fix.


## 2026-11-30 — Author account setup and recovery

- Added dedicated author invitation acceptance and password-reset pages with verified-session password forms.
- Routed new invitations and invitation retries to the account-creation page; routed password recovery to the reset page.
- Kept author invitations restricted to the configured test recipient while test mode is enabled.
- Made author account invitations optional during book submission; authors who opt out still receive a successful submission confirmation and can contact BBC later to request an account.
- Added an explicit admin confirmation step before sending an account invitation for an author who did not opt in during submission.
- Added branded invitation, magic-link, and recovery email templates with the secure URLs hidden behind clear action links. These templates still need to be copied into Supabase Dashboard → Authentication → Email Templates; see `AUTH_EMAIL_TEMPLATES.md`.
- Deployed Supabase Edge Functions: `submit-book` v18 and `invite-author` v13. Firebase Hosting still needs the updated branch files deployed.


## 2026-11-30 — Founder-confirmed author onboarding and documentation reconciliation

- Founder confirmed the author invitation link, account password creation, password reset, and sign-in work end to end.
- Verified live Supabase Edge Functions: `submit-book` v19, `invite-author` v13, and `claim-author-account` v5 are ACTIVE.
- Confirmed mandatory author-account consent is enforced by the deployed `submit-book` function; missing consent is rejected and accepted submissions record the consent timestamp.
- Confirmed the book-cover publishing privilege migration and author email synchronization migration are present in live migration history; verified the expected `service_role` table grants for publishing.
- Updated project status, next steps, and execution checklist to remove stale statements that invitations are deferred, consent is optional, or the migrations remain unapplied.
- Kept the strict test-recipient invitation restriction in place. General author invitation rollout is not approved.
- Remaining checks: unchecked-consent browser test, admin resend from both entry points, author/admin session isolation, Account Settings email change, catalogue lifecycle browser regression, reader/contact inbox tests, responsive/accessibility QA, and newsletter implementation.
- Supabase project warnings recorded for follow-up: leaked-password protection disabled, duplicate books index, and multiple permissive RLS policies.


## 2026-12-01 — Founder reports 17-point regression checklist passed

- Founder reports all 17 interactive checklist items passed, including author onboarding, mandatory consent, submission and duplicate-email handling, dashboard status, admin invitation/resend, moderation actions, catalogue placement, cover display, reader/contact forms, responsive review, and basic account/session privacy.
- The earlier `permission denied for table book_submissions` message is no longer occurring. The founder suspects the same browser profile was being used for an admin session and author testing; no database permission changes were made for this symptom. Use separate browser profiles for concurrent role testing.
- Remaining work is narrowed to the detailed checks not explicitly covered by the 17 items: both admin resend entry points and actual inbox receipt, admin-only author-dashboard denial, Account Settings email change, full catalogue lifecycle/public visibility, admin inbox privacy, collection-route/accessibility QA, Supabase warning review, newsletter, and release/deployment parity.
- Author invitations remain restricted to the configured test recipient; wider rollout still requires explicit founder approval.

## 2026-12-01 — Author Account Settings email-change repair

- Corrected the author portal's confirmation-link parser to decode the URL-encoded Supabase confirmation URL supplied in the email fragment.
- Added strict validation for the Supabase Auth verification origin/path, email-change type, token presence, and author-portal callback before enabling the Continue or copy actions. Invalid/missing links no longer leave a misleading placeholder link active.
- Standardized the email-change callback path and added the dedicated repository template `supabase/templates/email_change.html`.
- JavaScript syntax checks passed for the updated author portal and its inline URL parser.
- Hosted Supabase Change Email Address template still needs to be manually replaced, and the updated Firebase frontend still needs deployment and a fresh end-to-end test. No production deployment, Supabase dashboard setting change, or account email change was performed.


## 2026-12-01 — Simplified author email change

- Updated the author portal's email-change request and callback messaging for one confirmation link sent to the new address.
- Reworked the Change Email Address template to explain that the previous address receives an informational security notice, not a second confirmation request.
- Added `supabase/templates/email_changed_notification.html` for the old-address security notification.
- Recorded the required Supabase Dashboard configuration: Secure email change OFF and Email address changed notification ON.
- Hosted Supabase notification toggle and template changes remain a manual Dashboard task; this commit does not change hosted Auth settings or deploy the site.
- Fresh end-to-end testing remains required before release.
