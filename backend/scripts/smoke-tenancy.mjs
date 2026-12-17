import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { io } from 'socket.io-client';

const api = process.env.TASKFORGE_API_URL ?? 'http://127.0.0.1:3000/api/v1';
const inbox = process.env.TASKFORGE_MAILPIT_URL ?? 'http://127.0.0.1:8025';
const suffix = randomUUID().slice(0, 12);

async function timedFetch(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  // A regular timer keeps Node alive while a stalled connection is pending.
  // AbortSignal.timeout uses an unref timer, which can exit an ESM script with code 13.
  const timeout = setTimeout(() => controller.abort(new Error(`Timed out after ${timeoutMs}ms: ${url}`)), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function request(method, path, body, token, organizationId, expected = 200) {
  const response = await timedFetch(`${api}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(organizationId ? { 'x-organization-id': organizationId } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();
  assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(payload)}`);
  return payload.data;
}

async function waitForHealth() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await timedFetch(`${api}/health`, {}, 3000);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('API did not become healthy within 60 seconds');
}

async function verificationToken(email) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const response = await timedFetch(`${inbox}/api/v1/messages`);
    assert.equal(response.status, 200, 'Mailpit is unavailable');
    const messages = (await response.json()).messages ?? [];
    const message = messages.find((item) => item.To?.some((to) => to.Address === email));
    if (message) {
      const detail = await (await timedFetch(`${inbox}/api/v1/message/${message.ID}`)).json();
      const token = detail.Text?.match(/verification code is (\d{10})/)?.[1];
      assert.ok(token, `Verification token missing for ${email}`);
      return token;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Verification email missing for ${email}`);
}

async function invitationToken(email) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const messages = (await (await timedFetch(`${inbox}/api/v1/messages`)).json()).messages ?? [];
    const message = messages.find((item) =>
      item.To?.some((to) => to.Address === email) && item.Subject?.startsWith("You've been invited"),
    );
    if (message) {
      const detail = await (await timedFetch(`${inbox}/api/v1/message/${message.ID}`)).json();
      const token = detail.Text?.match(/\/invite\/([a-f0-9]+)/)?.[1];
      assert.ok(token, `Invitation token missing for ${email}`);
      return token;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Invitation email missing for ${email}`);
}

async function user(label) {
  const email = `smoke-${label}-${suffix}@taskforge.local`;
  await request('POST', '/auth/register', {
    email,
    password: 'LocalSmokeTest!234',
    firstName: 'Smoke',
    lastName: label,
  }, undefined, undefined, 201);
  const verified = await request('POST', '/auth/verify-email', {
    token: await verificationToken(email),
  }, undefined, undefined, 201);
  assert.ok(verified.accessToken);
  assert.ok(verified.user.currentOrganizationId);
  return { token: verified.accessToken, refreshToken: verified.refreshToken, id: verified.user.id, org: verified.user.currentOrganizationId, email };
}

console.log('Smoke: waiting for API health');
await waitForHealth();
console.log('Smoke: checking reviews and account setup');
const publicReviews = await request('GET', '/showcase/reviews?page=1&pageSize=5');
assert.ok(Array.isArray(publicReviews));
assert.ok(publicReviews.every((review) => ['planning', 'collaboration', 'delivery'].includes(review.reviewType)));
const reviewPage = await request('GET', '/showcase/reviews?page=2&pageSize=2');
assert.ok(Array.isArray(reviewPage));
await request('GET', '/showcase/reviews?page=0&pageSize=2', undefined, undefined, undefined, 400);
await request('GET', '/showcase/reviews?page=1&pageSize=30', undefined, undefined, undefined, 400);
assert.ok(publicReviews.every((review) => !('email' in review) && !('organizationId' in review)));
const alice = await user('alice');
const bob = await user('bob');
console.log('Smoke: checking tenant boundaries');
assert.notEqual(alice.org, bob.org);
const rotated = await request('POST', '/auth/refresh', { refreshToken: alice.refreshToken }, undefined, undefined, 201);
assert.ok(rotated.accessToken && rotated.refreshToken);
assert.notEqual(rotated.refreshToken, alice.refreshToken);
await request('POST', '/auth/refresh', { refreshToken: alice.refreshToken }, undefined, undefined, 401);
await request('POST', '/auth/logout', { refreshToken: rotated.refreshToken }, rotated.accessToken, undefined, 201);
await request('POST', '/auth/refresh', { refreshToken: rotated.refreshToken }, undefined, undefined, 401);
await request('GET', '/projects', undefined, undefined, alice.org, 401);
await request('POST', '/organizations/switch', { organizationId: alice.org }, bob.token, undefined, 403);
assert.deepEqual((await request('GET', '/organizations', undefined, bob.token)).map((org) => org.id), [bob.org]);

const reviewSubmission = { reviewType: 'planning', headline: 'A clearer weekly handoff', quote: 'The team can check the latest task owner and decision in one place before our weekly handoff.', reviewerTitle: 'Project lead', consentToPublish: true };
const submittedReview = await request('POST', '/showcase/reviews', reviewSubmission, alice.token, alice.org, 201);
assert.equal(submittedReview.status, 'pending');
await request('POST', '/showcase/reviews', reviewSubmission, alice.token, alice.org, 409);
await request('POST', '/showcase/reviews', { ...reviewSubmission, consentToPublish: false }, bob.token, bob.org, 400);
const publicReviewsAfterSubmission = await request('GET', '/showcase/reviews?page=1&pageSize=12');
assert.ok(publicReviewsAfterSubmission.every((review) => review.headline !== reviewSubmission.headline));

const project = await request('POST', '/projects', { name: `Isolation ${suffix}` }, alice.token, alice.org, 201);
const task = await request('POST', `/projects/${project.id}/tasks`, { title: 'Tenant boundary' }, alice.token, alice.org, 201);
const form = new FormData();
form.set('file', new Blob(['Attachment isolation check'], { type: 'text/plain' }), 'handoff.txt');
const uploadResponse = await timedFetch(`${api}/tasks/${task.id}/attachments`, {
  method: 'POST',
  headers: { authorization: `Bearer ${alice.token}`, 'x-organization-id': alice.org },
  body: form,
});
assert.equal(uploadResponse.status, 201, await uploadResponse.clone().text());
const attachment = (await uploadResponse.json()).data;
assert.equal(attachment.fileName, 'handoff.txt');
assert.ok(!('storageKey' in attachment));
assert.equal((await request('GET', `/tasks/${task.id}/attachments`, undefined, alice.token, alice.org)).length, 1);
const downloadResponse = await timedFetch(`${api}/tasks/${task.id}/attachments/${attachment.id}/download`, {
  headers: { authorization: `Bearer ${alice.token}`, 'x-organization-id': alice.org },
});
assert.equal(downloadResponse.status, 200);
assert.equal(await downloadResponse.text(), 'Attachment isolation check');
assert.match(downloadResponse.headers.get('content-disposition'), /attachment/);
await request('GET', `/tasks/${task.id}/attachments`, undefined, bob.token, bob.org, 404);
await request('DELETE', `/tasks/${task.id}/attachments/${attachment.id}`, undefined, bob.token, bob.org, 404);
const crossDownload = await timedFetch(`${api}/tasks/${task.id}/attachments/${attachment.id}/download`, {
  headers: { authorization: `Bearer ${bob.token}`, 'x-organization-id': bob.org },
});
assert.equal(crossDownload.status, 404);
const linked = await request('PATCH', `/tasks/${task.id}`, {
  githubIssueUrl: 'https://github.com/engmaryamameen/TaskForge/issues/1',
}, alice.token, alice.org);
assert.equal(linked.githubIssueUrl, 'https://github.com/engmaryamameen/TaskForge/issues/1');
await request('PATCH', `/tasks/${task.id}`, { githubIssueUrl: 'https://github.com.evil.example/owner/repo/issues/1' }, alice.token, alice.org, 400);
assert.equal((await request('GET', '/integrations/slack', undefined, alice.token, alice.org)).connected, false);
const githubConnection = await request('GET', '/integrations/github', undefined, alice.token, alice.org);
assert.equal(githubConnection.connected, false);
await request('GET', '/integrations/github/repositories', undefined, alice.token, alice.org, 400);
if (!githubConnection.configured) await request('POST', '/integrations/github/start', undefined, alice.token, alice.org, 503);
await request('PUT', '/integrations/slack', { webhookUrl: 'http://127.0.0.1/internal' }, alice.token, alice.org, 400);
assert.equal((await request('GET', `/projects/${project.id}`, undefined, alice.token, alice.org)).id, project.id);
assert.equal((await request('GET', `/tasks/${task.id}`, undefined, alice.token, alice.org)).id, task.id);

await request('GET', `/projects/${project.id}`, undefined, bob.token, bob.org, 404);
await request('GET', `/projects/${project.id}/tasks`, undefined, bob.token, bob.org, 404);
await request('PATCH', `/projects/${project.id}`, { name: 'Intrusion' }, bob.token, bob.org, 404);
await request('DELETE', `/projects/${project.id}`, undefined, bob.token, bob.org, 404);
await request('GET', `/tasks/${task.id}`, undefined, bob.token, bob.org, 404);
await request('GET', `/tasks/${task.id}/github-issue`, undefined, bob.token, bob.org, 404);
await request('GET', '/integrations/slack', undefined, bob.token, alice.org, 403);
await request('GET', '/integrations/github', undefined, bob.token, alice.org, 403);
await request('POST', '/integrations/github/start', undefined, bob.token, alice.org, 403);
await request('PATCH', `/tasks/${task.id}`, { status: 'done' }, bob.token, bob.org, 404);
await request('DELETE', `/tasks/${task.id}`, undefined, bob.token, bob.org, 404);
await request('POST', `/projects/${project.id}/tasks`, { title: 'Intrusion' }, bob.token, bob.org, 404);
await request('GET', '/projects', undefined, bob.token, alice.org, 403);
await request('GET', '/billing/subscription', undefined, bob.token, alice.org, 403);
await request('GET', '/billing/entitlements', undefined, bob.token, alice.org, 403);
await request('GET', '/billing/usage', undefined, bob.token, alice.org, 403);
assert.ok(!(await request('GET', '/tasks', undefined, bob.token, bob.org)).some((item) => item.id === task.id));
assert.ok(!(await request('GET', '/projects', undefined, bob.token, bob.org)).some((item) => item.id === project.id));
await request('POST', `/projects/${project.id}/tasks`, { title: 'Bad assignee', assignedTo: bob.id }, alice.token, alice.org, 400);

const moved = await request('PATCH', `/tasks/${task.id}`, { status: 'in_progress' }, alice.token, alice.org);
let taskHistory = [];
for (let attempt = 0; attempt < 12; attempt++) {
  taskHistory = await request('GET', `/activity?entityType=task&entityId=${task.id}`, undefined, alice.token, alice.org);
  if (taskHistory.some((entry) => entry.payload?.snapshot?.status === 'in_progress')) break;
  await new Promise((resolve) => setTimeout(resolve, 100));
}
assert.ok(taskHistory.some((entry) => entry.payload?.snapshot?.status === 'in_progress'), 'task change history should store the new state');
assert.deepEqual(await request('GET', `/activity?entityType=task&entityId=${task.id}`, undefined, bob.token, bob.org), [], 'another organization cannot read task history');
assert.equal(moved.status, 'in_progress');

const invited = await request('POST', '/organizations/invites', { email: bob.email, role: 'member' }, alice.token, alice.org, 201);
console.log('Smoke: checking invitations and WebSocket access');
assert.equal(invited.emailSent, true);
const invite = await invitationToken(bob.email);
await request('POST', '/invitations/accept', { token: invite }, bob.token, bob.org, 201);
await request('POST', '/organizations/invites', { email: `unauthorized-${suffix}@taskforge.local` }, bob.token, alice.org, 403);
await request('PUT', '/integrations/slack', { webhookUrl: 'https://hooks.slack.com/services/a/b/c' }, bob.token, alice.org, 403);
await request('PATCH', `/projects/${project.id}`, { name: 'Member cannot change owner project' }, bob.token, alice.org, 403);
await request('DELETE', `/projects/${project.id}`, undefined, bob.token, alice.org, 403);
await request('DELETE', `/tasks/${task.id}`, undefined, bob.token, alice.org, 403);
await request('DELETE', `/tasks/${task.id}/attachments/${attachment.id}`, undefined, bob.token, alice.org, 403);
await request('POST', '/billing/checkout-session', { planId: 'pro' }, bob.token, alice.org, 403);
await request('POST', '/billing/portal-session', undefined, bob.token, alice.org, 403);
await request('POST', '/billing/checkout-session', { planId: 'invalid' }, alice.token, alice.org, 400);
assert.equal((await request('GET', '/billing/subscription', undefined, alice.token, alice.org)).organizationId, alice.org);
assert.equal((await request('GET', '/billing/subscription', undefined, bob.token, bob.org)).organizationId, bob.org);

const socket = io(api.replace(/\/api\/v1$/, ''), {
  auth: { token: bob.token }, transports: ['websocket'], autoConnect: false,
});
console.log('Smoke: starting WebSocket tenant checks');
await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Socket did not connect within 5 seconds')), 5000);
  socket.once('connect', () => { clearTimeout(timeout); resolve(); });
  socket.once('connect_error', (error) => { clearTimeout(timeout); reject(error); });
  socket.connect();
});
const joined = await socket.timeout(3000).emitWithAck('join-org', { orgId: alice.org });
assert.equal(joined.status, 'ok', JSON.stringify(joined));
let taskEvents = 0;
socket.on('task.updated', () => { taskEvents += 1; });
await request('PATCH', `/tasks/${task.id}`, { status: 'done' }, alice.token, alice.org);
for (let attempt = 0; attempt < 20 && taskEvents === 0; attempt++) {
  await new Promise((resolve) => setTimeout(resolve, 100));
}
assert.equal(taskEvents, 1, 'Member did not receive organization task event');

const assigned = await request('POST', `/projects/${project.id}/tasks`, {
  title: 'Assigned inside organization', assignedTo: bob.id,
}, alice.token, alice.org, 201);
let notifications;
for (let attempt = 0; attempt < 20; attempt++) {
  notifications = await request('GET', '/notifications', undefined, bob.token, alice.org);
  if (notifications.some((item) => item.entityId === assigned.id)) break;
  await new Promise((resolve) => setTimeout(resolve, 250));
}
const notification = notifications.find((item) => item.entityId === assigned.id);
assert.ok(notification, 'Assignment notification missing');
const otherOrgNotifications = await request('GET', '/notifications', undefined, bob.token, bob.org);
assert.ok(otherOrgNotifications.every((item) => item.organizationId === bob.org));
await request('POST', `/notifications/${notification.id}/read`, undefined, bob.token, bob.org, 201);
const stillUnread = await request('GET', '/notifications', undefined, bob.token, alice.org);
assert.equal(stillUnread.find((item) => item.id === notification.id)?.read, false);
await request('POST', `/notifications/${notification.id}/read`, undefined, bob.token, alice.org, 201);
const nowRead = await request('GET', '/notifications', undefined, bob.token, alice.org);
assert.equal(nowRead.find((item) => item.id === notification.id)?.read, true);

await request('PATCH', `/organizations/members/${bob.id}/role`, { role: 'admin' }, bob.token, alice.org, 403);
await request('PATCH', `/organizations/members/${bob.id}/role`, { role: 'admin' }, alice.token, alice.org);
await request('PATCH', `/organizations/members/${bob.id}/role`, { role: 'member' }, alice.token, alice.org);
await request('PATCH', `/organizations/members/${alice.id}/role`, { role: 'member' }, alice.token, alice.org, 409);
await request('DELETE', `/organizations/members/${alice.id}`, undefined, alice.token, alice.org, 409);
const revoked = new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Member revocation event missing after 5 seconds')), 5000);
  socket.once('org-access-revoked', (event) => { clearTimeout(timeout); resolve(event); });
});
await request('DELETE', `/organizations/members/${bob.id}`, undefined, alice.token, alice.org);
assert.equal((await revoked).organizationId, alice.org);
assert.equal((await socket.timeout(3000).emitWithAck('join-org', { orgId: alice.org })).status, 'error');
await request('PATCH', `/tasks/${task.id}`, { status: 'in_progress' }, alice.token, alice.org);
await new Promise((resolve) => setTimeout(resolve, 300));
assert.equal(taskEvents, 1, 'Removed member received an organization task event');
socket.disconnect();
await request('GET', '/projects', undefined, bob.token, alice.org, 403);
await request('GET', '/notifications', undefined, bob.token, alice.org, 403);
await request('PATCH', `/organizations/members/${alice.id}/role`, { role: 'admin' }, bob.token, bob.org, 404);
await request('DELETE', `/tasks/${task.id}/attachments/${attachment.id}`, undefined, alice.token, alice.org);
assert.deepEqual(await request('GET', `/tasks/${task.id}/attachments`, undefined, alice.token, alice.org), []);

console.log('Smoke passed: auth rotation, billing scope, invitation, project, task, attachment, member, notification, and WebSocket tenant workflows');
