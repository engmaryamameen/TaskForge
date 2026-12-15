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

## Design direction

TaskForge should support focused planning with clear hierarchy, readable content density, and one primary action per screen. The project uses a restrained blue for actions, semantic status colors, and compact workspace navigation. Mobile controls should remain reachable without covering form content; moving tasks must have an explicit control in addition to drag and drop. Reusable inputs, buttons, cards, empty states, and spacing rules are the basis for the next screen pass. This direction draws on [Linear's interface thinking](https://linear.app/now/behind-the-latest-design-refresh), [GitHub Projects' interchangeable views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project), and [Asana's accessible design guidance](https://asana.com/inside-asana/accessible-design), without reproducing their layouts.

## Screenshots from the local checkout

![Mobile workspace registration after spacing fix](screenshots/signup-mobile.jpg)

![Desktop workspace registration after spacing fix](screenshots/signup-desktop.jpg)

![Mobile project empty state](screenshots/projects-mobile.jpg)

![Member management controls in the separate feature branch](screenshots/members-desktop.jpg)

These are local captures from review branches, not screenshots of the deployed demo. The member screenshot branch currently includes the older sidebar; the mobile navigation fix is a separate branch.

## Walkthrough

For the locally checked version: start Compose, run the frontend, register a disposable account, open Mailpit at port 8025, follow the verification link, and sign in. Create or switch a workspace, add a project, create a task, move it between statuses, and inspect activity. Invite a second disposable user and verify that a member can see only the organizations they belong to. Run `npm test` from `backend` to repeat the API tenant checks. The separate member branch also checks role changes, access removal, and socket revocation.

## Implemented versus planned

| Implemented and locally checked | Planned or unverified |
| --- | --- |
| Account verification, local startup, projects/tasks, tenant smoke checks, notification scoping, mobile auth spacing | Full browser journey suite, multi-instance live delivery, database composite tenant constraints |
| Existing public demo account authenticates on an older deployment | Deploying the reviewed revision and establishing safe sample-data reset |
| Stripe-free local startup | Stripe sandbox lifecycle and Safepay sandbox integration |
| Member management on an unmerged branch | Review, CI, deployment, and combined UI verification |

No real user research or usability feedback has been collected for this work. Screenshots and local tests are engineering evidence, not customer validation.
