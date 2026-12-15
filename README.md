# TaskForge

TaskForge is a project and task workspace built with Next.js, NestJS, PostgreSQL, Redis, BullMQ, and Socket.IO. This repository is under active engineering review. The interface and architecture are substantial, but a successful build is not proof of production readiness. See the [audit and roadmap](docs/audit-and-roadmap.md), [architecture guide](docs/architecture.md), and [portfolio case study](docs/portfolio-case-study.md) for verified behavior and remaining work.

## Demo status

The [existing public demo](https://task-forge-peach.vercel.app/) accepted the repository's documented sample account on 16 December 2026 and displayed a populated workspace. It is an older deployed build; changes in review branches are not present there. The previous `task-forge-demo.vercel.app` link returns `DEPLOYMENT_NOT_FOUND` and should not be used. Do not enter real customer information in the public sample workspace.

## Local setup

Requirements: Docker with Compose, Node.js 20 or newer, and npm.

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

Open [TaskForge](http://localhost:3001) and register a new account. Verification mail appears in [Mailpit](http://localhost:8025). Follow its link to finish registration. The Compose database and inbox are local test services; their fixed development credentials must not be used for a public deployment.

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
| Collaboration | Socket.IO room membership and asynchronous jobs | Multi-instance delivery and reconnect audit |
| Notifications | Org-scoped API reads and updates | Persisted bell hydration and complete UI lifecycle |
| Billing | Free workspaces start without Stripe keys; Stripe code exists | Stripe sandbox verification and Safepay implementation |
| Deployment | Existing older public demo responds | Reproducible deployment of this revision and safe data reset |

Paid billing is unavailable until provider keys, plans, webhooks, and sandbox tests are configured. Do not treat the existing code as a live payment integration.

## Engineering rules

Use a named feature or fix branch and open a PR into `main`; do not push directly to `main`. Run the API smoke test and frontend type check/build before review. Migration files in `backend/src/infrastructure/database/migrations` are applied by the one-shot `migrate` service before the API and worker start. Production secrets belong in the hosting environment, never in the repository or screenshots.

This project is MIT licensed; see [LICENSE](LICENSE).
