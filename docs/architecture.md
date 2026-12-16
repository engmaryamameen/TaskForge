# TaskForge architecture guide

This guide describes the checked-out application and its verified local behavior as of 16 December 2026. It does not certify the public deployment.

The public landing page retrieves review previews from `showcase_reviews` through `GET /api/v1/showcase/reviews` with `page` and `pageSize` query parameters. The homepage rotates public reviews through five visible positions on desktop and `/reviews` pages through the rest. Fresh installs contain no reviews: schema migrations do not insert fictional feedback or accounts. Older local development databases may retain `is_sample=true` rows from prior testing; the API and UI label those as samples. A verified, signed-in user can submit one review with explicit publication consent through `POST /api/v1/showcase/reviews`; a unique submitter index enforces that limit. Submissions remain pending. Real reviews require both `approved_at` and `consent_recorded_at` before the public API returns them. This endpoint returns only curated display fields. A moderator interface and real customer feedback are not yet available.

The plans section reads `GET /api/v1/billing/plans`, a public catalog of plan names, prices, and capacity limits from the `plans` table. Billing plans are product configuration seeded by the older billing migration, not demo accounts or testimonials. Paid upgrade checkout is not offered from the public page until the complete user flow is available. Projects and tasks remain accessible regardless of age. The organization-scoped activity API limits change history to 3 months on Free and 6 months on Pro; Enterprise has no time cutoff. The rows are retained so an upgrade can reveal older history. New project and task events include full current business-field snapshots; older events created before that change may have partial snapshots.

## Runtime map

```mermaid
flowchart LR
  UI[Next.js client] -->|HTTP with JWT and active org header| API[NestJS API]
  UI <-->|Socket.IO JWT handshake| WS[Realtime gateway]
  API --> PG[(PostgreSQL)]
  API --> Redis[(Redis)]
  API --> Queue[BullMQ]
  Queue --> Worker[Separate worker]
  Worker --> PG
  API --> SMTP[SMTP / local Mailpit]
  API --> Stripe[Stripe when configured]
```

The frontend uses React Query for server data and Zustand for the authenticated session and UI state. Backend controllers validate input and request scope; services implement workflow rules; repositories use TypeORM. Domain events feed activity, notifications, usage accounting, and live updates. API and worker use the same PostgreSQL and Redis services.

## Identity and tenant boundary

A signed JWT identifies the user. Organization context comes from `x-organization-id` or the user's active organization; the membership guard checks that the user belongs to it and provides the role. Project and task reads include the validated organization ID, and task creation checks that its project and assignee belong to that organization. Notification reads and read mutations also use organization ID. A WebSocket client must authenticate and pass a membership check before joining an organization room.

The local smoke workflow exercises foreign project and task IDs, a spoofed organization header, invalid assignment, invitation permissions, and notification scope. A separate member management branch adds role changes, removal, last-admin protection, and socket room revocation. The current task table denormalizes `organization_id` for query speed, but the database does not yet enforce a composite project/organization foreign key. Application checks cover normal API writes; direct database writes and future jobs require an additional constraint review.

## Database and migrations

PostgreSQL stores users, organizations, memberships, invitations, projects, tasks, activity, notifications, billing plans, subscriptions, usage, and processed webhook records. Project and task deletion is soft deletion. Invitations store token hashes. Refresh tokens are hashed and rotated. The `migrate` container runs TypeORM migrations before API and worker startup; production uses migration files rather than schema synchronization.

Migration safety still needs a populated-data rehearsal, rollback strategy, and constraint audit. Subscription records allow a null Stripe customer ID so free local workspaces can start without a payment account.

## Jobs and live delivery

BullMQ processes activity and notification work in a separate worker. Socket.IO rooms deliver updates to connected users and organizations. Redis is used for queues, rate limits, and caches. Current live delivery is in-process per API instance; a multi-instance Socket.IO adapter and cross-instance revocation are not yet implemented. Event delivery, retries, and cache invalidation require more failure testing.

## Billing boundary

The repository has Stripe checkout, portal, and webhook code. Its test API key and one monthly Pro price were verified against the signed-in sandbox account, but no checkout or webhook transaction has been completed. Free workspaces run without Stripe keys; paid checkout fails closed when Stripe is not configured. Safepay's sandbox API key can mint a test auth token, but subscriptions, a public webhook endpoint, and a verified webhook secret are not yet configured. A correct dual-provider design must persist provider identity and a pending checkout reference, verify each provider's webhook against its raw body, deduplicate events, and grant entitlements only after a verified payment event. A browser redirect is display feedback only.

## Deployment and operations

`docker-compose.yml` is the reproducible local stack. It binds the API and Mailpit only to localhost and keeps PostgreSQL and Redis off host ports. Mailpit is the default transport; an ignored `.env.smtp.local` can supply real SMTP settings for local delivery. Verification codes are generated with a cryptographic random source, stored only as hashes, expire after 24 hours, and are replaced on resend. The existing public Vercel demo at `task-forge-peach.vercel.app` is an older build and is not evidence that these changes are live. Deployment of this revision needs a documented host, production database and Redis, secret storage, HTTPS webhook endpoints, migration job, worker health checks, and sample-data reset procedure.

Secrets must be set in the deployment environment. The Compose JWT and database values are disposable local defaults. Do not reuse them publicly.

## Review gates

1. Apply migrations against a copy of populated data.
2. Run backend lint, build, dependency audit, and tenant workflow test.
3. Run frontend type check, build, keyboard checks, and desktop/tablet/mobile journey checks.
4. Verify provider webhooks in sandbox, including duplicates, bad signatures, delayed events, and cancellation.
5. Deploy a preview, inspect logs for secret leakage, and verify safe sample data.
6. Require passing CI and human PR review before merging into `main`.
# External connections

The GitHub App connection is scoped to one TaskForge user and organization. Its OAuth state and PKCE verifier live in Redis for ten minutes and are consumed once. The callback rechecks organization membership before encrypting access and refresh tokens in PostgreSQL. The repository picker uses the GitHub App installations visible to the connected user; issue fetches use that user's token. A validated public issue URL remains available as a fallback. GitHub App registration and live installation are still required before this flow is usable outside mock tests.

Workspace admins may connect a Slack incoming webhook in Settings. The URL is restricted to `hooks.slack.com`, encrypted with `INTEGRATIONS_ENCRYPTION_KEY`, and never returned by the API. Task domain events enqueue small, organization-scoped jobs; the separate worker loads the matching organization’s connection and posts the task title and status. Queue attempts use exponential backoff. Slack delivery can be duplicated if Slack accepts a message but the worker loses its acknowledgment before marking the job complete; it is not an exactly-once protocol.
