import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const api = process.env.TASKFORGE_API_URL ?? 'http://127.0.0.1:3000/api/v1';
const inbox = process.env.TASKFORGE_MAILPIT_URL ?? 'http://127.0.0.1:8025';
const apiHost = new URL(api).hostname;
const inboxHost = new URL(inbox).hostname;
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
if (!localHosts.has(apiHost) || !localHosts.has(inboxHost)) {
  throw new Error('This script only seeds a local API and local Mailpit inbox.');
}

const suffix = randomBytes(5).toString('hex');
const password = `Demo-${randomBytes(12).toString('base64url')}aA1!`;

async function request(method, path, body, account, expected = 200) {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(account ? { authorization: `Bearer ${account.token}`, 'x-organization-id': account.org } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const payload = await response.json();
  assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(payload)}`);
  return payload.data;
}

async function mailToken(email, pattern) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(`${inbox}/api/v1/messages`, { signal: AbortSignal.timeout(5000) });
    assert.equal(response.status, 200, 'Local Mailpit is required');
    const messages = (await response.json()).messages ?? [];
    for (const message of messages.filter((item) => item.To?.some((to) => to.Address === email))) {
      const detail = await (await fetch(`${inbox}/api/v1/message/${message.ID}`)).json();
      const token = detail.Text?.match(pattern)?.[1];
      if (token) return token;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Local email for ${email} did not arrive`);
}

async function createAccount(firstName, lastName) {
  const email = `demo-${firstName.toLowerCase()}-${suffix}@taskforge.local`;
  await request('POST', '/auth/register', { email, password, firstName, lastName }, undefined, 201);
  const token = await mailToken(email, /verification code is (\d{10})/);
  const verified = await request('POST', '/auth/verify-email', { token }, undefined, 201);
  return { email, id: verified.user.id, token: verified.accessToken, org: verified.user.currentOrganizationId };
}

const owner = await createAccount('Alex', 'Morgan');
const teammate = await createAccount('Sam', 'Rivera');
const invite = await request('POST', '/organizations/invites', { email: teammate.email, role: 'member' }, owner, 201);
assert.equal(invite.emailSent, true);
const inviteToken = await mailToken(teammate.email, /\/invite\/([a-f0-9]+)/);
await request('POST', '/invitations/accept', { token: inviteToken }, teammate, 201);

const projects = [
  {
    name: 'Customer onboarding',
    description: 'Make the first week clear for new customers and the team supporting them.',
    tasks: [
      ['Map the first-week journey', 'done', 'high', 14],
      ['Draft the welcome guide', 'in_progress', 'medium', 5],
      ['Test invitation email on mobile', 'todo', 'medium', 8],
      ['Review support handoff', 'todo', 'low', 11],
    ],
  },
  {
    name: 'Product improvements',
    description: 'Ship focused changes requested during recent customer conversations.',
    tasks: [
      ['Triage feedback from recent calls', 'done', 'medium', 10],
      ['Improve task search results', 'in_progress', 'high', 4],
      ['Add a clearer empty project state', 'todo', 'medium', 9],
      ['Review notification wording', 'todo', 'low', 12],
    ],
  },
  {
    name: 'Spring website release',
    description: 'Refresh the site, confirm launch scope, and prepare the release handoff.',
    tasks: [
      ['Confirm launch scope with stakeholders', 'done', 'high', 12],
      ['Review homepage copy', 'in_progress', 'high', 3],
      ['Finish mobile navigation', 'in_progress', 'urgent', 2],
      ['Prepare release checklist', 'todo', 'medium', 7],
    ],
  },
];

for (const entry of projects) {
  const project = await request('POST', '/projects', { name: entry.name, description: entry.description }, owner, 201);
  for (const [title, status, priority, daysUntilDue] of entry.tasks) {
    const dueDate = new Date(Date.now() + daysUntilDue * 86400000).toISOString().slice(0, 10);
    await request('POST', `/projects/${project.id}/tasks`, {
      title, status, priority, dueDate, assignedTo: teammate.id,
    }, owner, 201);
  }
}

console.log(`Local demo ready at http://localhost:3001/login`);
console.log(`Owner: ${owner.email}`);
console.log(`Teammate: ${teammate.email}`);
console.log(`Password for both accounts: ${password}`);
console.log('These are disposable local accounts. Do not use this password elsewhere.');
