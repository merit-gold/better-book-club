# Better Book Club — Newsletter and Google Search Milestones

**Prepared:** 2026-12-01  
**Repository:** https://github.com/merit-gold/better-book-club  
**Working branch:** `task-003/immersive-homepage-redesign`  
**Owner:** Founder (final decision-maker)

This document records approved direction and implementation requirements so a future AI developer can continue without asking the founder to repeat decisions. Read this alongside `AI_HANDOFF_PROMPT.md`, `AI_WORKFLOW.md`, `PROJECT_STATUS.md`, `NEXT_STEP.md`, `DECISIONS.md`, and `PROJECT_EXECUTION_CHECKLIST.md`.

## 1. Newsletter milestone — approved decisions

**Status: Approved and planned; not implemented yet.**

- Selected email marketing provider: **GetResponse**.
- Management model: **Hybrid** — BBC manages subscriber records and CSV exports; GetResponse creates, schedules, sends and reports on newsletter campaigns.
- Source of truth: **Supabase**, owned and controlled by BBC.
- Existing Supabase Auth email delivery: keep the founder's current Gmail SMTP configuration for authentication and account-related messages.
- Resend: not required for this milestone. Reconsider only if a later, specific requirement justifies it.
- Do not purchase a paid plan, domain, or add paid service without founder approval.
- Do not send campaigns without explicit founder approval.

Official provider: https://www.getresponse.com/

### 1.1 Intended workflow

1. A visitor voluntarily signs up through a BBC newsletter form.
2. BBC records the email, optional first name, consent evidence and signup source in Supabase.
3. BBC sends a confirmation email (double opt-in); the contact becomes active only after confirmation.
4. An authorized BBC admin reviews subscriber records and exports only eligible, confirmed active subscribers as CSV.
5. The admin imports that CSV into the BBC newsletter audience/list in GetResponse.
6. The admin creates and sends campaigns using GetResponse.
7. Unsubscribes and complaints/bounces must be reconciled so BBC does not re-export ineligible addresses.

### 1.2 Separate permissions

Newsletter consent is independent of author submission/account invitation consent and reader/contact forms. Never automatically subscribe an author because they submitted a book or requested an author account.

Suggested checkbox wording:

> I would like to receive the Better Book Club newsletter, including book recommendations, reading updates and community news. I understand that I can unsubscribe at any time.

Do not pre-check this checkbox. Record the consent wording/version, timestamp, source and relevant status.

### 1.3 Suggested Supabase data model

Create a migration for a private `public.newsletter_subscribers` table. Review the existing schema and naming conventions before implementation. Suggested fields:

- `id` UUID primary key
- `email` normalized, required
- `first_name` optional
- `status` constrained to pending, active, unsubscribed (and, if useful, suppressed)
- `consent_given` boolean
- `consent_timestamp` timestamptz
- `consent_version` text
- `signup_source` text
- `confirmation_token_hash` and expiry/confirmation metadata (never store raw reusable tokens)
- `confirmed_at` timestamptz
- `unsubscribed_at` timestamptz
- `provider_sync_status` / `provider_synced_at` for future integration
- `created_at`, `updated_at`

Enforce normalized unique email identity (or an equivalent safe uniqueness strategy). Design confirmation and unsubscribe tokens as single-use, expiring, securely generated values; store only hashes where feasible. Avoid exposing subscriber data through anonymous SELECT or public Supabase APIs.

### 1.4 Admin requirements

Add a Newsletter Subscribers section to the existing admin experience:

- Counts for all, pending, active and unsubscribed/suppressed contacts.
- Search and filter by email, name, status and signup source.
- View consent date/version and confirmation date.
- Export CSV for **confirmed active subscribers only**.
- Optionally provide a separate suppression/unsubscribed export for reconciliation; never mix these addresses into the active import file.
- Record admin export activity if consistent with the existing audit approach.
- Restrict all list access and export actions to authorized administrators, enforced server-side as well as in the UI.

### 1.5 Manual hybrid operations and unsubscribe safety

The initial version uses manual CSV export/import. This is intentionally simpler than building a GetResponse API integration immediately.

However, manual transfer creates a critical risk: a reader can unsubscribe through GetResponse while BBC still has that reader marked active. Before each future export/import, reconcile GetResponse unsubscribes, complaints and other suppression statuses back into Supabase. Do not re-add an unsubscribed contact just because they remain in an old CSV. Document an admin procedure and retain a BBC-side suppression record.

Later phase: evaluate GetResponse API/webhook/event synchronisation to import contacts and reconcile unsubscribes/suppressions automatically. Never let a provider sync silently overwrite stronger BBC consent evidence or reactivate an unsubscribed address.

### 1.6 Newsletter implementation phases

1. Inspect current Supabase schema, RLS, Edge Function conventions, Turnstile patterns and admin architecture.
2. Add subscriber schema/migration, indexes, constraints and least-privilege RLS/grants.
3. Implement public signup form(s) (homepage and footer), separate optional name, clear unchecked consent, validation, rate limiting and appropriate bot protection.
4. Implement double opt-in confirmation and safe, one-click unsubscribe.
5. Implement admin subscriber list, status filters, consent history and secure CSV export.
6. Document and test GetResponse list setup, CSV column mapping, import and unsubscribe reconciliation.
7. Test duplicate signup, case/whitespace-normalized emails, confirmation expiry/reuse, unsubscribe, re-subscribe with fresh consent, CSV exclusions, unauthorized access, spam protection and failure paths.
8. Only after stable manual operation, evaluate API/webhook automation with founder approval.

**Not in the first release:** a BBC newsletter campaign editor, campaign scheduler, campaign sender, or duplicate campaign analytics dashboard. GetResponse owns those functions under the approved hybrid model.

## 2. Google Search visibility / SEO milestone

**Status: Founder has asked to begin this work. Technical implementation and Search Console verification are not yet complete.**

### 2.1 Hosting and public URL

The currently known hosted URL is:

- https://better-book-club.web.app/

The site is hosted on Firebase Hosting. The founder has not confirmed ownership of a custom domain; do not assume one exists or require purchasing one. The Firebase `web.app` URL can be submitted to Google Search Console as a URL-prefix property. A custom domain can be considered later, but is not a prerequisite for Google indexing.

### 2.2 Initial repository inspection findings (Task 003 branch)

- The homepage already has a descriptive HTML title, meta description and Open Graph title/description.
- About, Explore and For Authors pages also have descriptive titles, meta descriptions and Open Graph metadata.
- Some other public pages need a page-by-page metadata audit and consistent canonical/robots/social metadata.
- The book detail page starts with generic metadata and then uses client-side JavaScript to fetch a public book record and inject the title and description. Google can render JavaScript, but important book content and metadata should not depend solely on delayed client-side rendering if we want reliable discovery.
- Collection pages use query parameters (for example, `collection.html?collection=featured`) and JavaScript to load catalogue entries.
- Initial path checks on this branch did not find repository-root `robots.txt` or `sitemap.xml`. Recheck before creating them.
- Firebase Hosting currently serves the repository root as its public directory. Any sitemap/robots files must be placed where Hosting actually serves them.
- Public catalogue queries filter to approved, published, non-deleted book records. SEO work must preserve this publication/privacy boundary.

These findings are source inspection only; they do not prove which commit is currently deployed or what Google can fetch from production.

### 2.3 SEO implementation requirements

1. Audit every intended public page: homepage, About, Explore, For Authors, For Readers, Contact, Club Journal, Privacy Notice, public collection pages and published book details.
2. Add unique, accurate page titles and meta descriptions. Avoid keyword stuffing and misleading claims.
3. Add canonical URLs and consistent Open Graph/social sharing metadata where appropriate.
4. Add a root `robots.txt` that allows crawling of public pages and points to the sitemap. Do not mistake robots.txt for access control; private pages must remain protected by authentication/server authorization.
5. Add a valid XML sitemap for canonical, public, index-worthy URLs only. Exclude admin pages, author portal/account pages, submission forms where inappropriate, private records, unpublished books, deleted books and duplicate/query variants.
6. Ensure all public pages are reachable through ordinary crawlable HTML links.
7. Add appropriate structured data only where the page content supports it (for example, Organization/WebSite on the homepage and Book on individual book detail pages). Never invent ratings, reviews, prices, author details or awards.
8. For dynamic book details, ensure each published book has a stable, crawlable URL and useful title/description/content. Evaluate pre-rendering or server-side/dynamic metadata/sitemap generation if client-side rendering alone proves inadequate. Preserve Supabase RLS and never expose private submission data.
9. Keep the current design and functionality intact. SEO changes must not change editorial rules, catalogue visibility, or book publication state.
10. Validate HTML, metadata uniqueness, canonical destinations, robots/sitemap syntax, internal links, mobile usability and page response status.

### 2.4 Google Search Console setup (founder account action)

1. Open https://search.google.com/search-console/about and sign in to the Google account the founder controls.
2. Add a **URL-prefix property** for the exact hosted origin: `https://better-book-club.web.app/`.
3. Choose an available ownership verification method. For this Firebase Hosting site, an HTML verification file or HTML meta-tag method may be suitable; follow the exact instructions Google provides. If using a verification file, place it at the hosting root and deploy only after founder approval. Do not publish verification tokens in public chat or unrelated documentation.
4. Once ownership is verified, submit `https://better-book-club.web.app/sitemap.xml` after the sitemap has been implemented and deployed.
5. Use URL Inspection on the homepage and key public pages; request indexing for a small number of important URLs.
6. Monitor Page Indexing, Sitemaps, Core Web Vitals and mobile usability reports as available. Fix discovered errors.
7. Search Console submission and indexing requests are not guarantees. Google controls crawling, indexing and ranking; timelines can range from days to weeks or longer.

### 2.5 Content and long-term discoverability

- Publish useful, original, accurate book introductions and editorial content with clear value to readers.
- Give every public book page meaningful unique text; avoid thin or duplicate pages.
- Use natural phrases readers might search for in page titles, headings, image alt text and internal link labels.
- Keep images descriptive and performant; provide meaningful alt text.
- Earn relevant links through author/publisher relationships, literary communities, social profiles and genuine mentions. Do not buy spam links or use keyword stuffing.
- Do not promise first-page rankings or instant indexing.
- A custom domain is a branding option, not a technical requirement for initial indexing.

## 3. Approval and deployment boundaries

- Work on the founder-approved Task 003 branch unless the founder explicitly chooses another branch.
- Do not merge to `main`.
- Do not deploy Firebase Hosting or change production configuration without explicit founder approval.
- Search Console ownership verification and sitemap submission require founder account access/actions; never pretend these have been completed by repository changes.
- Do not change Supabase production schema or data without inspecting the current project and obtaining the required approval under the project workflow.
- Do not buy GetResponse or any other plan or send campaigns without explicit approval.

## 4. Recommended immediate work order

1. Complete the Google SEO source audit and implement low-risk technical foundations on Task 003: consistent page metadata, canonical handling, root robots.txt, sitemap for stable public pages, and appropriate structured data.
2. Review dynamic collection/book URLs and determine whether server-side/pre-rendered content is needed for strong book-level indexing.
3. Run static validation and prepare a deployment/Google Search Console checklist for the founder. Do not deploy without approval.
4. After the technical SEO foundation is reviewed and deployed with approval, verify the site in Search Console and submit the sitemap.
5. Start the newsletter milestone with schema/security inspection, then implement signup, confirmation, admin list and CSV export before provider automation.

## 5. Handoff instruction for the next AI

Start by reading this document and the current project continuity files. Verify the current branch, repository files, deployed site, Firebase Hosting configuration and live Supabase state before assuming anything. The founder's selected provider and hybrid model are settled decisions; do not reopen them unless the founder asks. Newsletter and SEO implementation status must be reported honestly and separately from plans.
