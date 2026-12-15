import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { io } from 'socket.io-client';

const api = process.env.TASKFORGE_API_URL ?? 'http://127.0.0.1:3000/api/v1';
const inbox = process.env.TASKFORGE_MAILPIT_URL ?? 'http://127.0.0.1:8025';
const suffix = randomUUID().slice(0, 12);

async function request(method, path, body, token, organizationId, expected = 200) {
  const response = await fetch(`${api}${path}`, {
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
      const response = await fetch(`${api}/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('API did not become healthy within 60 seconds');
}

async function verificationToken(email) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const response = await fetch(`${inbox}/api/v1/messages`);
    assert.equal(response.status, 200, 'Mailpit is unavailable');
    const messages = (await response.json()).messages ?? [];
    const message = messages.find((item) => item.To?.some((to) => to.Address === email));
    if (message) {
      const detail = await (await fetch(`${inbox}/api/v1/message/${message.ID}`)).json();
      const token = detail.Text?.match(/verify-email\?token=([a-f0-9]+)/)?.[1];
      assert.ok(token, `Verification token missing for ${email}`);
      return token;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Verification email missing for ${email}`);
}

async function invitationToken(email) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const messages = (await (await fetch(`${inbox}/api/v1/messages`)).json()).messages ?? [];
    const message = messages.find((item) =>
      item.To?.some((to) => to.Address === email) && item.Subject?.startsWith("You've been invited"),
    );
    if (message) {
      const detail = await (await fetch(`${inbox}/api/v1/message/${message.ID}`)).json();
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
  return { token: verified.accessToken, id: verified.user.id, org: verified.user.currentOrganizationId, email };
}

await waitForHealth();
const alice = await user('alice');
const bob = await user('bob');
assert.notEqual(alice.org, bob.org);

const project = await request('POST', '/projects', { name: `Isolation ${suffix}` }, alice.token, alice.org, 201);
const task = await request('POST', `/projects/${project.id}/tasks`, { title: 'Tenant boundary' }, alice.token, alice.org, 201);
assert.equal((await request('GET', `/projects/${project.id}`, undefined, alice.token, alice.org)).id, project.id);
assert.equal((await request('GET', `/tasks/${task.id}`, undefined, alice.token, alice.org)).id, task.id);

await request('GET', `/projects/${project.id}`, undefined, bob.token, bob.org, 404);
await request('PATCH', `/projects/${project.id}`, { name: 'Intrusion' }, bob.token, bob.org, 404);
await request('GET', `/tasks/${task.id}`, undefined, bob.token, bob.org, 404);
await request('PATCH', `/tasks/${task.id}`, { status: 'done' }, bob.token, bob.org, 404);
await request('DELETE', `/tasks/${task.id}`, undefined, bob.token, bob.org, 404);
await request('POST', `/projects/${project.id}/tasks`, { title: 'Intrusion' }, bob.token, bob.org, 404);
await request('GET', '/projects', undefined, bob.token, alice.org, 403);
await request('POST', `/projects/${project.id}/tasks`, { title: 'Bad assignee', assignedTo: bob.id }, alice.token, alice.org, 400);

const moved = await request('PATCH', `/tasks/${task.id}`, { status: 'in_progress' }, alice.token, alice.org);
assert.equal(moved.status, 'in_progress');

const invited = await request('POST', '/organizations/invites', { email: bob.email, role: 'member' }, alice.token, alice.org, 201);
assert.equal(invited.emailSent, true);
const invite = await invitationToken(bob.email);
await request('POST', '/invitations/accept', { token: invite }, bob.token, bob.org, 201);
await request('POST', '/organizations/invites', { email: `unauthorized-${suffix}@taskforge.local` }, bob.token, alice.org, 403);

const socket = io(api.replace(/\/api\/v1$/, ''), {
  auth: { token: bob.token }, transports: ['websocket'], autoConnect: false,
});
await new Promise((resolve, reject) => {
  socket.once('connect', resolve);
  socket.once('connect_error', reject);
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
const revoked = new Promise((resolve) => socket.once('org-access-revoked', resolve));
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

console.log('Smoke passed: account, invitation, task, member management, permission, and notification tenant workflows');
