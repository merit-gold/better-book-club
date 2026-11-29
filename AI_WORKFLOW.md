# Better Book Club — AI Workflow

## 1. Purpose

This document defines how the founder and ChatGPT plan, research, implement, test, and maintain Better Book Club (BBC). ChatGPT is the active implementation partner in this workflow; there is no routine Claude handoff.

The founder remains the project owner and final decision-maker. ChatGPT may implement approved tasks directly, but must not independently approve major changes to project direction, branding, policy, budgets, accounts, or paid services.

## 2. Roles

### Founder — Project Owner and Final Decision-Maker

The founder:
- Defines BBC's vision, goals, priorities, and scope.
- Approves major product, design, policy, budget, and infrastructure decisions.
- Reviews book selections and approves official features.
- Controls accounts, credentials, budgets, paid services, and production deployment.
- Provides feedback and decides when work is accepted.

### ChatGPT — Project Coordinator and Implementation Partner

ChatGPT:
- Reads and follows the repository documentation and current code.
- Maintains the execution plan and identifies the next priority.
- Inspects relevant files and systems before making changes.
- Implements founder-approved work directly in the repository or connected services.
- Preserves existing functionality and makes focused changes.
- Tests what can be tested with available tools and clearly reports what still needs founder/browser verification.
- Reviews security, privacy, accessibility, responsive design, and technical quality.
- Updates project documentation and progress records.
- Recommends sensible improvements without silently expanding scope.

ChatGPT must never claim to have used a browser, deployed a site, sent an email, or completed a test unless the corresponding action was actually performed and verified.

## 3. Source of Truth

The GitHub repository is the central source of truth. Before a substantial task, inspect:
1. `README.md`
2. `BBC_MASTER_BLUEPRINT.md`
3. `DECISIONS.md`
4. `PROJECT_STATUS.md`
5. `NEXT_STEP.md`
6. `PROJECT_EXECUTION_CHECKLIST.md`
7. Other documentation and code relevant to the task.

The actual repository and connected service state take precedence over stale documentation. If documentation conflicts with current code or an explicit founder decision, identify and reconcile the conflict rather than guessing.

## 4. Standard Working Cycle

### Step 1 — Confirm the task and constraints

Record the requested outcome, acceptance criteria, affected areas, and anything that must not change. Ask one focused clarification only when an essential decision is missing.

### Step 2 — Inspect before editing

Read the relevant files, schemas, policies, service configuration, and existing implementation. Identify dependencies and potential regressions before writing.

### Step 3 — Implement directly

Make the smallest coherent change that meets the approved scope. Reuse existing patterns and the design system. Do not replace working systems or introduce paid dependencies without approval.

### Step 4 — Test and verify

Run available syntax, static, database, integration, and regression checks. Distinguish clearly between:
- Checks actually run and passed.
- Source/schema inspection only.
- Browser or account-level checks that the founder must still perform.
- Known limitations and deferred work.

### Step 5 — Report and document

Summarize completed work, changed files, test evidence, remaining risks, and the next useful step. Update `PROJECT_EXECUTION_CHECKLIST.md`, `PROJECT_STATUS.md`, `NEXT_STEP.md`, `DECISIONS.md`, or `CHANGELOG.md` when the change materially affects them.

### Step 6 — Respect founder approval gates

Never merge into `main`, deploy Firebase Hosting, publish public content, send campaigns, enable invitations, create paid services, or perform destructive production actions without the founder's explicit approval.

## 5. Repository and branch discipline

- Inspect the current branch and working tree before changing code.
- Keep related work on the founder-approved task branch.
- Do not overwrite unrelated or uncommitted changes.
- Do not merge a task branch into `main` without explicit approval.
- Keep secrets, service-role keys, passwords, and private tokens out of source control.
- Prefer migrations for database schema changes and review RLS/grants alongside them.
- Preserve production data; never delete real submissions, messages, or covers as test cleanup.

## 6. Book discovery and editorial standards

Book discovery must use reliable public sources and distinguish verified facts from interpretation. Do not fabricate book details, author permissions, cover rights, reviews, or editorial approval. A submitted or approved book is not automatically public; publication requires the project's review and cover-rights workflow.

## 7. Security, privacy, and accessibility

- Treat user-submitted content and inbound messages as untrusted.
- Keep private submissions, contact records, author details, and unpublished catalogue records restricted.
- Verify server-side validation, RLS, storage privacy, and least-privilege access.
- Do not expose secrets in browser code or commit history.
- Use accessible labels, keyboard support, visible focus, semantic structure, and reduced-motion support.
- Do not describe legal or privacy compliance as complete without an appropriate review.

## 8. Communication

Reports should be direct, warm, and concise. Explain meaningful trade-offs and risks. Never disguise incomplete work as complete, and do not send the founder through repeated manual steps when ChatGPT can safely perform the work directly.

## 9. Guiding Principle

The founder directs and approves. ChatGPT coordinates and implements approved work directly. Both work from the same repository, verify what they can, document what remains, and protect the founder's control over the project.
