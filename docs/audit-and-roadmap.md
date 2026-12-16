# TaskForge: verified state and delivery plan

Audit date: 16 December 2026. This document records observed behavior and code inspection, not a claim of production readiness.

## Verified now

- The Next.js frontend builds and renders a responsive sign-in screen at desktop and 390 px mobile width.
- The Compose stack applies migrations and runs the API, worker, PostgreSQL, Redis, and a local email inbox after the fixes in this branch.
- An API smoke test registers and verifies two users, creates and moves a task, and confirms that foreign project and task IDs and a spoofed organization header are denied.
- The API uses JWT authentication, organization membership guards, scoped project and task queries, DTO validation, and a separate activity worker. These mechanisms need broader failure and concurrency testing.

## Incomplete or unverified

- The previously advertised `task-forge-demo.vercel.app` link returns Vercel `DEPLOYMENT_NOT_FOUND`. A different, older deployment at `task-forge-peach.vercel.app` accepted the public demo account on 16 December 2026 and displayed sample data. It does not contain these review-branch fixes; deployment of this revision and demo-data safety still need verification.
- Member removal and role changes are implemented on a separate unmerged feature branch; the invitation acceptance and role-denial paths passed local smoke checks. A wider browser and concurrency audit remains.
- The notification bell builds an in-memory event list; it does not hydrate persistent notifications on reload. WebSocket authorization after membership changes and multi-instance delivery need tests.
- Stripe is optional for free workspaces in this branch, but paid checkout, portal, webhook lifecycle, and billing UI are not verified. Safepay support is requested and planned; it is not implemented. Do not advertise paid billing as complete.
- The application has no automated browser tests. Major flows, error states, touch targets, and keyboard behavior need a device matrix.
- The original lockfiles had high and critical dependency findings. The local update removes high and critical backend findings, while frontend dependency findings and CI verification remain under review.
- Authentication tokens are persisted in browser storage. A dedicated review of token storage, refresh concurrency, CORS, rate limits, and logout remains.
- Existing screenshots predate this audit. They are visual references, not evidence of the current hosted state.

## Order of work

1. Stabilize local startup, migrations, CI, and a meaningful tenant smoke test; fix clear cross-tenant notification reads.
2. Complete account, invitation, membership, project, task, and notification journeys with permission and database tests.
3. Audit WebSockets and background jobs for tenant isolation and delivery failures; add reconnect and revocation tests.
4. Refine the shared UI system and all major desktop, tablet, and mobile screens; run keyboard and accessibility checks.
5. Add Stripe and Safepay through provider-specific checkout and verified webhooks; keep paid features hidden until sandbox flows pass.
6. Deploy with safe sample data, verify the public demo, then publish current screenshots, a walkthrough, and an honest case study.

## Design direction

TaskForge should feel calm and operational: a compact workspace rail, a clear content hierarchy, readable task density, and one primary action per view. Board and list should share task language and state rules. Reserve strong blue for actions and status colors for semantic meaning; avoid decorative gradients in dense work areas. On touch screens, replace drag-only interactions with explicit move controls and keep forms within the viewport.

The direction draws on [Linear's emphasis on a familiar, fluid interface](https://linear.app/now/behind-the-latest-design-refresh), [GitHub Projects' interchangeable table and board views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project), and [Asana's accessible design guidance](https://asana.com/inside-asana/accessible-design). TaskForge's typography, palette, layout, and interaction details should be its own system.
