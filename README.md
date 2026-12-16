# TaskForge

TaskForge is a project and task workspace built with Next.js, NestJS, PostgreSQL, Redis, BullMQ, and Socket.IO. This repository is under active engineering review. The interface and architecture are substantial, but a successful build is not proof of production readiness. See the [audit and roadmap](docs/audit-and-roadmap.md), [architecture guide](docs/architecture.md), and [portfolio case study](docs/portfolio-case-study.md) for verified behavior and remaining work.

The landing page's review section reads perspectives from the `showcase_reviews` database table through the public `GET /api/v1/showcase/reviews` endpoint. The homepage loads public reviews in bounded pages and rotates them through five visible positions on desktop; `/reviews` browses up to six per page with server-side pagination. Database migrations create the review schema but insert **no sample reviews or user accounts**. A fresh installation shows the empty review state. Verified account holders can submit one review through `/reviews`; the API records explicit publication consent and keeps submissions pending. A real review and its optional reviewer attribution are returned only after approval and consent timestamps are recorded. A moderator interface is not yet implemented, so submitted reviews do not publish automatically. Existing local test databases may still contain older labeled sample rows; these are local test content, not customer testimonials.

The landing page's plans section reads the Free, Pro, and Enterprise catalog from public `GET /api/v1/billing/plans`. The Free action opens registration. Paid upgrades are labeled as previews because the checkout user journey is not yet complete in this demo; the page does not offer a purchase control for them. Plan windows apply to project and task change history, not to the project and task records themselves. Enterprise history has no time cutoff.

## Demo status

For a self-hosted production path, environment settings, migrations, frontend deployment, verification, backups, and common failures, see the [production deployment guide](docs/production-deployment.md). It documents a deployable topology; it does not claim that this revision is already live.

The [existing public demo](https://task-forge-peach.vercel.app/) accepted the repository's documented sample account on 16 December 2026 and displayed a populated workspace. It is an older deployed build; changes in review branches are not present there. The previous `task-forge-demo.vercel.app` link returns `DEPLOYMENT_NOT_FOUND` and should not be used. Do not enter real customer information in the public sample workspace.

## Local setup

Requirements: Docker with Compose, Node.js 20 or newer, and npm. The default stack starts with free billing. If you have sandbox keys, put them in a gitignored `.env.development` file at the repository root and run `docker compose --env-file .env.development up -d --build`. Never commit that file.

```sh
# From the repository root: PostgreSQL, Redis, migrations, API, worker, and local inbox.
docker compose up -d --build
curl http://localhost:3000/api/v1/health

# In a second terminal:
cd frontend
cp .env.local.example .env.local
npm ci
npm run dev
```

Open [TaskForge](http://localhost:3001) and register a new account. By default, the verification code appears in [Mailpit](http://localhost:8025). Enter the ten-digit code on the check-email screen. Already-issued verification links remain valid until they expire. The Compose database and inbox are local test services; their fixed development credentials must not be used for a public deployment.

To populate a separate, disposable demo workspace with two members, three projects, tasks across the board, assignment notifications, and dashboard metrics, run `npm run demo:seed:local` from `backend` after the API and Mailpit are healthy. The script prints random local sign-in credentials. It refuses non-local API or inbox URLs, and does not add sample accounts or content through migrations. Each run creates a new isolated workspace; remove its local database volume when you no longer need it. The content demonstrates product behavior and is not customer feedback.

To send real mail locally, create a gitignored `.env.smtp.local` at the repository root with `TASKFORGE_SMTP_HOST`, `TASKFORGE_SMTP_PORT`, `TASKFORGE_SMTP_SECURE`, `TASKFORGE_SMTP_USER`, `TASKFORGE_SMTP_PASS`, and `TASKFORGE_SMTP_FROM` (for example, `TaskForge <verified-sender@example.com>`). Use `true` for port 465 and `false` for port 587. Then run `docker compose --env-file .env.smtp.local up -d --build api worker`. The default Compose command still uses Mailpit, which is required by the automated smoke test. Keep real credentials out of the repository and out of screenshots. Use a sender address accepted by the SMTP provider; otherwise delivery may be rejected or rewritten.

To run the tenant workflow check after the stack starts:

```sh
cd backend
npm ci
npm test
```

This test creates disposable local accounts, projects, tasks, invitations, and notifications. It checks cross-organization object access and role failures. It does not replace a full end-to-end or security test suite.

To stop the stack without deleting local test data, run `docker compose down`. To remove its database volume as well, run `docker compose down -v` only when you intend to erase the local data.

## Current feature state

| Area | Verified or available | Still required |
| --- | --- | --- |
| Accounts | Register, email verify, login, and refresh paths run locally | Broader recovery and session tests |
| Workspaces | Create, switch, invite, and list members | Role change and removal branch awaiting review |
| Work | Project and task creation, movement, filters, board and list views | More browser workflow and concurrency tests |
| Attachments | Signed-in workspace members can add, list, and download task files; uploader or admin can remove them | Object storage and orphan cleanup for multi-host deployments |
| Collaboration | Socket.IO room membership and asynchronous jobs | Multi-instance delivery and reconnect audit |
| Notifications | Org-scoped API reads and updates | Persisted bell hydration and complete UI lifecycle |
| Billing | Free workspaces start without Stripe keys; Stripe test API credentials were checked locally | Stripe webhook and checkout test, Safepay subscription flow |
| Deployment | Existing older public demo responds | Reproducible deployment of this revision and safe data reset |

Paid billing is unavailable until provider keys, plans, webhooks, and sandbox tests are configured. Do not treat the existing code as a live payment integration.

### Connections

- **GitHub issues:** The GitHub App flow is implemented with one-time OAuth state, PKCE, encrypted user tokens, and a repository issue picker. It needs a GitHub App registration with metadata and issues read permission, a callback URL, and a client secret before it can be used live. Once connected, a user can choose an issue from installed repositories they can access. A public issue URL may also be pasted as a fallback. No two-way sync is claimed.
- **Slack:** A workspace administrator can add a Slack incoming webhook in Settings → Connections. Task create, update, and delete events are queued for delivery to that channel. Connecting sends a test message. Task titles and status leave TaskForge when this is enabled. Webhook URLs are encrypted in the database and are never returned by the API.

Set `INTEGRATIONS_ENCRYPTION_KEY` to a stable, random 64-character hexadecimal value in production. Keep it out of source control and back it up: changing it makes existing Slack connections unreadable. The local Docker Compose file contains a development-only key. No Slack workspace is connected by default.

For GitHub, set `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, and `GITHUB_APP_CALLBACK_URL` to the URL ending in `/api/v1/integrations/github/callback`. Configure the App for the minimum read permissions and selected repositories. Settings shows the connection as unavailable until the App is configured. The OAuth callback and token exchange have automated mock tests, but a live installation and authorization have not yet been verified.

## Engineering rules

Use a named feature or fix branch and open a PR into `main`; do not push directly to `main`. Run the API smoke test and frontend type check/build before review. Migration files in `backend/src/infrastructure/database/migrations` are applied by the one-shot `migrate` service before the API and worker start. The pending integration and review schema is consolidated in `1797394000000-AddIntegrationsAndShowcaseSchema.ts`; it contains no sample data or credentials. Production secrets belong in the hosting environment, never in the repository or screenshots.

This project is MIT licensed; see [LICENSE](LICENSE).
