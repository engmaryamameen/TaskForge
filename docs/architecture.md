# TaskForge architecture guide

This guide describes the checked-out application and its verified local behavior as of 16 December 2026. It does not certify the public deployment.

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

The repository currently has Stripe checkout, portal, and webhook code, but no verified sandbox transaction in this audit. Free workspaces can run without Stripe keys; paid checkout fails closed when Stripe is not configured. Safepay is requested but not yet implemented. A correct dual-provider design must persist provider identity and a pending checkout reference, verify each provider's webhook against its raw body, deduplicate events, and grant entitlements only after a verified payment event. A browser redirect is display feedback only.

## Deployment and operations

`docker-compose.yml` is the reproducible local stack. It binds the API and Mailpit only to localhost and keeps PostgreSQL and Redis off host ports. The existing public Vercel demo at `task-forge-peach.vercel.app` is an older build and is not evidence that these changes are live. Deployment of this revision needs a documented host, production database and Redis, secret storage, HTTPS webhook endpoints, migration job, worker health checks, and sample-data reset procedure.

Secrets must be set in the deployment environment. The Compose JWT and database values are disposable local defaults. Do not reuse them publicly.

## Review gates

1. Apply migrations against a copy of populated data.
2. Run backend lint, build, dependency audit, and tenant workflow test.
3. Run frontend type check, build, keyboard checks, and desktop/tablet/mobile journey checks.
4. Verify provider webhooks in sandbox, including duplicates, bad signatures, delayed events, and cancellation.
5. Deploy a preview, inspect logs for secret leakage, and verify safe sample data.
6. Require passing CI and human PR review before merging into `main`.
