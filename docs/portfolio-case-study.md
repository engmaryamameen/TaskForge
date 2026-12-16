# TaskForge case study — work in progress

**Product:** a shared workspace for projects and tasks. **Role:** full-stack engineering and design review. **Status:** local fixes are committed on review branches; this revision has not been deployed or merged.

## Problem and starting point

TaskForge already had a broad feature set and attractive screens, but the public README claimed production readiness without an executable verification path. The advertised demo link returned Vercel `DEPLOYMENT_NOT_FOUND`. Local Compose startup failed, automated backend tests passed with no tests, and the phone registration action could cover password guidance. The working public demo at [task-forge-peach.vercel.app](https://task-forge-peach.vercel.app/) is an older build that accepted the repository's public sample account during this audit. Its behavior does not verify the fixes described here.

## What was changed and checked locally

- Repaired the Compose startup order and configuration. API, worker, database, Redis, migrations, and Mailpit start together.
- Added a workflow test that creates separate accounts and checks foreign project/task IDs, spoofed organization context, invalid assignees, invitations, task movement, and notification scope.
- Scoped notification reads and updates to both user and organization, restricted CORS, and redacted bearer credentials from request logs.
- Made free workspaces start without Stripe keys and kept paid checkout unavailable when those keys are absent.
- Moved the phone sign-up action into normal page flow so password guidance remains readable, improved form message association, made mobile navigation dismissible, and removed a nonfunctional upgrade prompt.
- Added member role and removal controls in a separate branch, with last-admin protection and live room revocation. Local API and socket tests pass, but that branch still awaits review.
- Added a public home at `/` for signed-out visitors and moved the signed-in dashboard to `/dashboard`. The home uses the supplied wave artwork over a navy-to-teal gradient, with a sample board clearly identified as sample data. Sign-in and registration use a white form canvas beside a compact project preview; mobile keeps the form in one reading order, with a keyboard-reachable password visibility control.

## Design direction

TaskForge uses a practical hierarchy: the next action first, then current work, then reporting when there is enough data to report. The public page carries a navy-to-teal gradient from top to footer under artwork supplied for this project; the auth screens keep the canvas white, give more width to the form, and use a smaller project preview. The board preview shows sample data without invented customer logos, counts, or claims. The dashboard shows real projects before it has tasks, then introduces charts only when there is enough task data. Mobile controls stay in the document flow and task movement is available through the edit form as well as drag and drop. This direction draws on [Linear's interface thinking](https://linear.app/now/behind-the-latest-design-refresh), [GitHub Projects' interchangeable views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project), and [Asana's accessible design guidance](https://asana.com/inside-asana/accessible-design), without reproducing their layouts.

## Screenshots from the local checkout

![Public home on desktop](screenshots/home-desktop.jpg)

![Public home on mobile](screenshots/home-mobile.jpg)

![Public home at tablet width](screenshots/home-tablet.jpg)

![Desktop sign-in with a smaller project preview](screenshots/login-desktop.jpg)

![Desktop workspace registration on a white canvas](screenshots/register-desktop.jpg)

![Mobile workspace registration with password guidance visible](screenshots/register-mobile.jpg)

![Mobile task board after moving a task](screenshots/board-mobile.jpg)

![Mobile project empty state](screenshots/projects-mobile.jpg)

![Member management controls in the separate feature branch](screenshots/members-desktop.jpg)

These are local captures from review branches, not screenshots of the deployed demo. The member screenshot was captured before the mobile navigation and auth design changes were combined.

## Walkthrough

For the locally checked version: start Compose, run the frontend, register a disposable account, open Mailpit at port 8025, follow the verification link, and sign in. Create or switch a workspace, add a project, create a task, move it between statuses, and inspect activity. Invite a second disposable user and verify that a member can see only the organizations they belong to. Run `npm test` from `backend` to repeat the API tenant checks. The separate member branch also checks role changes, access removal, and socket revocation.

## Implemented versus planned

| Implemented and locally checked | Planned or unverified |
| --- | --- |
| Public home route, account verification, local startup, projects/tasks, tenant smoke checks, notification scoping, mobile auth spacing | Consistent visual system across every signed-in screen, full browser journey suite, multi-instance live delivery, database composite tenant constraints |
| Existing public demo account authenticates on an older deployment | Deploying the reviewed revision and establishing safe sample-data reset |
| Stripe-free local startup | Stripe sandbox lifecycle and Safepay sandbox integration |
| Member management on an unmerged branch | Review, CI, deployment, and combined UI verification |

No real user research or usability feedback has been collected for this work. Screenshots and local tests are engineering evidence, not customer validation.
