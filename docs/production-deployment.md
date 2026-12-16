# Production deployment

This is an operational guide for the **self-hosted Compose API and worker** plus a separately hosted Next.js frontend. It is not a record of a completed production launch. The existing Vercel demo is an older build; it must not be treated as verification of this revision.

## Topology and prerequisites

- A Linux host with Docker Engine and Compose, persistent storage, DNS, and an HTTPS reverse proxy or load balancer in front of the API. The supplied Nginx container listens on HTTP port 80 only; terminate TLS before traffic reaches it.
- A separate Next.js deployment (for example, Vercel) with its root directory set to `frontend`. Build with Node.js 20 or newer. The browser must reach the API and Socket.IO through its public HTTPS hostname.
- Access to the repository's GitHub Container Registry backend image. The CI workflow publishes `sha-<short commit>` tags only after a push to `main`. Keep the deployment pinned to a reviewed image tag.
- A verified SMTP sender. Account verification and password recovery require actual email delivery. Do not use Mailpit or a disposable sender for a public deployment.

The Compose file starts private PostgreSQL 16 and Redis 7 containers. PostgreSQL data and task uploads remain on named host volumes. Back up and monitor both; a single host is not highly available. If using managed PostgreSQL or Redis, deploy the API, worker, and migration job separately with `DB_*`, `DB_SSL`, `REDIS_*`, and `REDIS_TLS` settings; the supplied production Compose file does **not** switch to managed services.

## Secrets and environment

Copy `.env.production.example` to a private environment file outside version control, set file permissions to owner only, and replace every `CHANGE_ME` value. Generate independent random values for `DB_PASSWORD` and `JWT_SECRET` (at least 32 characters), and 32 random bytes encoded as 64 hexadecimal characters for `INTEGRATIONS_ENCRYPTION_KEY`. Store and back up the encryption key securely: changing it makes existing connection tokens unreadable. Never reuse local Compose credentials.

| Setting | Use |
| --- | --- |
| `TAG` | Reviewed GHCR `sha-...` image tag; avoid `latest` for releases. |
| `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Private Compose PostgreSQL credentials and database. |
| `JWT_SECRET`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL` | Signing secret and session lifetimes. |
| `FRONTEND_URL` | Exact public HTTPS frontend origin used for CORS and email links. |
| `SMTP_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Mail transport and authorized sender. Use `SMTP_SECURE=true` for implicit TLS on port 465 or `false` for STARTTLS on port 587. |
| `INTEGRATIONS_ENCRYPTION_KEY` | Stable 64-character hex key for encrypted GitHub and Slack connections. |
| `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_CALLBACK_URL` | Optional GitHub connection. Callback must use the public API HTTPS hostname and `/api/v1/integrations/github/callback`. Grant only the required repository and issue read permissions. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_PRO`, `STRIPE_PRICE_ID_ENTERPRISE` | Optional Stripe checkout. The site and billing page expose checkout only when all four values are present. Keep them unset until sandbox checkout, renewal, cancellation, and webhook behavior are verified. Safepay is not implemented. |

The `DB_HOST` and `REDIS_HOST` values inside production Compose point at its private services. Do not put managed hostnames into the Compose env file and expect them to be used. `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` are **frontend build-time** values. Set them to the public API origin (for example `https://api.example.com`) in the frontend host; rebuild after changing them. The API path `/api/v1` is appended by the frontend client. The API CORS origin is derived from `FRONTEND_URL`, so deploy the same exact frontend origin there.

## Deploy and verify

1. Configure DNS and HTTPS for the frontend and API. Ensure the external proxy forwards `/api/` and `/socket.io/` to the Nginx container and supports WebSocket upgrades. Restrict port 80 on the host to the proxy or trusted ingress.
2. Set the private environment file. Back up the database before upgrading an existing installation. Review pending migrations under `backend/src/infrastructure/database/migrations` for data changes; migrations run once before API and worker startup.
3. Pull and start the pinned image from the repository root:

   ```sh
   docker compose --env-file /secure/path/taskforge.env -f docker-compose.prod.yml pull
   docker compose --env-file /secure/path/taskforge.env -f docker-compose.prod.yml up -d
   docker compose --env-file /secure/path/taskforge.env -f docker-compose.prod.yml ps
   ```

4. Check `migrate` exited successfully and `api`, `worker`, `postgres`, `redis`, and `nginx` are healthy/running. Probe `https://api.example.com/api/v1/health`. Inspect `docker compose ... logs --tail=100 migrate api worker` if any service fails.
5. Deploy the frontend from the same reviewed commit, with `frontend` as the project root and both public API/socket variables set. Visit the homepage, register using a real mailbox, enter the emailed code, sign in, create a workspace and project, create and move a task, and verify notifications. Check browser console and network for failed API or WebSocket requests.
6. Enable optional providers only after their individual test flows pass. Stripe needs an HTTPS webhook endpoint and valid price IDs. GitHub needs a registered App and the exact callback URL. Slack incoming webhooks are configured per workspace in Settings. Do not seed sample accounts or demo reviews into the public database.

For a demo, create a dedicated workspace with safe fictional project and task content through the application, give it a separate account, and reset it between public uses. The local `demo:seed:local` script intentionally refuses a non-local API; do not bypass that guard for a public environment. Do not place real customer data, credentials, or invented customer testimonials in the demo.

## Updates, rollback, and backups

Pin each release to its Git commit and image tag. Take a PostgreSQL backup and verify it can be restored before any schema-changing release. Run the new migration job, verify health and critical flows, then publish the frontend build. Roll back the image and frontend only if the migration is compatible with the older code; otherwise restore the verified database backup in a maintenance window. Do not run `docker compose down -v` on a live deployment: it deletes the database volume.

Back up PostgreSQL, the `uploads` volume, and the `INTEGRATIONS_ENCRYPTION_KEY` separately. Task attachments are limited to 5 MB per file and 20 files per task; only PNG, JPEG, PDF, and plain text are accepted. They are served through authenticated task endpoints, never as public static files. This volume-based storage is for one API host; move to S3-compatible object storage before scaling the API across hosts. Set retention, monitor free disk space, failed email delivery, API/worker restarts, queue failures, and non-2xx webhook responses. PostgreSQL and Redis are not exposed on host ports by the Compose file. Keep the Docker host, images, and TLS proxy updated.

## Common failures

| Symptom | Check |
| --- | --- |
| Migration job fails | Database credentials, volume ownership, migration logs, and whether an earlier migration partially applied. Do not skip it to start the API. |
| API unhealthy | `JWT_SECRET` length, database/Redis reachability, API logs, and `/api/v1/health`. |
| Frontend loads but data does not | `NEXT_PUBLIC_API_URL` includes the correct HTTPS API origin; `FRONTEND_URL` matches the frontend origin; API proxy forwards `/api/`. Rebuild after public env changes. |
| Board updates do not arrive live | Proxy forwards `/socket.io/` with upgrade headers; `NEXT_PUBLIC_SOCKET_URL` points to the API origin; API and browser logs show an authenticated connection. |
| Verification email missing | `SMTP_ENABLED=true`, valid sender and provider credentials, provider delivery logs, and spam folder. Do not mark accounts verified manually. |
| Paid checkout unavailable | Stripe keys, price IDs and webhook secret are configured; verify the complete test-mode lifecycle before enabling public purchase controls. |
| GitHub connection unavailable | App ID, client secret, callback URL, encryption key, and App installation permissions. |

This guide covers one self-hosted API/worker node. Multi-node WebSocket delivery, managed database failover, Safepay payments, and end-to-end paid checkout remain separate engineering work.
