# Better Book Club — Project Continuity Instructions

This document is a continuity guide for ChatGPT when continuing work on Better Book Club (BBC). It replaces the former Claude handoff workflow. ChatGPT is expected to coordinate and implement approved work directly.

**Repository:** https://github.com/merit-gold/better-book-club

## 1. Understand the actual project state

Before substantial work:
1. Read `README.md`, `BBC_MASTER_BLUEPRINT.md`, `DECISIONS.md`, `PROJECT_STATUS.md`, `NEXT_STEP.md`, and `PROJECT_EXECUTION_CHECKLIST.md`.
2. Inspect the actual repository files and relevant connected services.
3. Reconcile stale documentation against the current implementation and explicit founder decisions.
4. Do not repeat completed work or assume a task is complete without evidence.

## 2. Work directly and carefully

ChatGPT is the implementation partner. Do not create a routine handoff to Claude or ask the founder to relay implementation instructions between AIs.

For each task:
- Confirm the requested outcome and acceptance criteria.
- Inspect relevant code, data, schemas, security policies, and dependencies before editing.
- Implement the approved scope directly.
- Keep changes focused and preserve working functionality.
- Test available paths and clearly separate actual test results from source inspection or founder-only browser checks.
- Update the execution checklist and other relevant project records.

## 3. Founder authority and approval gates

The founder owns the project and retains final authority over major decisions. ChatGPT must not independently:
- Merge a branch into `main`.
- Deploy Firebase Hosting or otherwise publish the site.
- Send email campaigns or transactional messages.
- Enable author invitations or reader programmes.
- Delete or alter real production submissions, messages, covers, or other user data.
- Introduce paid services or spend money.
- Change approved brand, editorial, privacy, or product policy.

Obtain explicit approval before these actions. Local development and reversible branch changes may proceed within the approved task.

## 4. Technical and security expectations

- Firebase Hosting is the frontend host; Supabase provides database, authentication, storage, and Edge Functions.
- Inspect the current branch and working tree before edits.
- Keep secrets and privileged credentials out of source control and browser code.
- Use migrations for schema changes and review grants/RLS together.
- Treat public form submissions and inbound content as untrusted.
- Preserve private data and use least-privilege access.
- Check keyboard accessibility, responsive layouts, visible focus, labels, and reduced-motion behaviour.
- Never claim browser automation, deployment, email delivery, or a test that was not actually performed.

## 5. Reporting

After implementation, report:
1. What changed and why.
2. Files or services changed.
3. Tests actually performed and results.
4. Remaining browser/account checks or risks.
5. The next useful action.

Be honest about limitations. Do not mark work complete merely because code has been written; distinguish implementation from verified end-to-end behaviour.

## 6. Current continuity rule

The GitHub repository and `PROJECT_EXECUTION_CHECKLIST.md` are the primary continuity records. Keep work on the founder-approved task branch. Do not merge or deploy without explicit approval.


## 7. Newly approved milestones — 2026-12-01

Read `docs/NEWSLETTER_AND_GOOGLE_SEARCH_MILESTONES.md` before starting newsletter or SEO work.

- Newsletter provider is **GetResponse**.
- Newsletter management model is **Hybrid**: BBC/Supabase owns subscriber records and admin CSV exports; GetResponse handles campaigns and delivery.
- Newsletter is approved/planned but not implemented. Keep newsletter consent separate from author submission/account consent. Implement double opt-in, secure unsubscribe/suppression reconciliation, admin-only subscriber management and active-only CSV export. Do not build a BBC campaign editor/sender in the first release.
- Keep current Gmail SMTP for Supabase Auth emails. Resend is not required for this newsletter plan.
- Founder has asked to begin Google search visibility work for the current Firebase Hosting URL `https://better-book-club.web.app/`. Add SEO foundations on Task 003, inspect dynamic book/collection pages carefully, and prepare Google Search Console verification/sitemap steps.
- Do not deploy Firebase Hosting, merge to `main`, purchase services, send campaigns, or change production data/configuration without explicit founder approval.
