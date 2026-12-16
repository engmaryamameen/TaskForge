require('ts-node/register/transpile-only');
require('reflect-metadata');
const assert = require('node:assert/strict');
const { validate } = require('class-validator');
const { SlackService } = require('../src/modules/integrations/slack.service');
const { GithubService } = require('../src/modules/integrations/github.service');
const { CreateTaskDto } = require('../src/modules/tasks/dto/create-task.dto');

async function main() {
  const previousKey = process.env.INTEGRATIONS_ENCRYPTION_KEY;
  const previousFetch = global.fetch;
  const previousGithubEnv = Object.fromEntries(['GITHUB_APP_CLIENT_ID', 'GITHUB_APP_CLIENT_SECRET', 'GITHUB_APP_CALLBACK_URL'].map((name) => [name, process.env[name]]));
  process.env.INTEGRATIONS_ENCRYPTION_KEY = 'a'.repeat(64);
  process.env.GITHUB_APP_CLIENT_ID = 'test-client';
  process.env.GITHUB_APP_CLIENT_SECRET = 'test-secret';
  process.env.GITHUB_APP_CALLBACK_URL = 'http://localhost:3000/api/v1/integrations/github/callback';
  const rows = new Map();
  const requests = [];
  const repository = {
    existsBy: async ({ organizationId }) => rows.has(organizationId),
    upsert: async (row) => { rows.set(row.organizationId, row); },
    findOneBy: async ({ organizationId }) => rows.get(organizationId) ?? null,
    delete: async ({ organizationId }) => { rows.delete(organizationId); },
  };
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    return { ok: true, status: 200 };
  };

  try {
    const slack = new SlackService(repository);
    assert.deepEqual(await slack.status('org-a'), { connected: false });
    await assert.rejects(slack.connect('org-a', 'https://hooks.slack.com.evil.test/services/A/B/C'));
    await assert.rejects(slack.connect('org-a', 'http://127.0.0.1/services/A/B/C'));
    assert.equal(requests.length, 0, 'Invalid webhook reached the network');

    const webhook = 'https://hooks.slack.com/services/A/B/C';
    assert.deepEqual(await slack.connect('org-a', webhook), { connected: true });
    assert.equal(requests.length, 1, 'Connecting should send exactly one test message');
    assert.ok(!rows.get('org-a').encryptedWebhook.includes(webhook), 'Webhook URL stored in plaintext');
    assert.deepEqual(await slack.status('org-b'), { connected: false });
    await slack.sendTaskEvent({ organizationId: 'org-b', type: 'task.created', taskId: 'other', title: 'Other tenant' });
    assert.equal(requests.length, 1, 'Other organization reached the connected webhook');
    await slack.sendTaskEvent({ organizationId: 'org-a', type: 'task.created', taskId: 'task-a', title: 'Ship work' });
    assert.equal(requests.length, 2);
    assert.equal(requests[1].url, webhook);
    assert.match(requests[1].options.body, /Ship work/);
    await slack.disconnect('org-a');
    assert.deepEqual(await slack.status('org-a'), { connected: false });

    const task = new CreateTaskDto();
    task.title = 'Issue link';
    task.githubIssueUrl = 'https://github.com/owner/repo/issues/123';
    assert.equal((await validate(task)).length, 0);
    task.githubIssueUrl = 'https://github.com.evil.test/owner/repo/issues/123';
    assert.ok((await validate(task)).some((error) => error.property === 'githubIssueUrl'));

    const githubRows = new Map();
    const states = new Map();
    const github = new GithubService({
      findOneBy: async ({ organizationId, userId }) => githubRows.get(`${organizationId}:${userId}`) ?? null,
      upsert: async (row) => { githubRows.set(`${row.organizationId}:${row.userId}`, row); },
      save: async (row) => { githubRows.set(`${row.organizationId}:${row.userId}`, row); },
      delete: async ({ organizationId, userId }) => { githubRows.delete(`${organizationId}:${userId}`); },
    }, { existsBy: async ({ organizationId, userId }) => organizationId === 'org-a' && userId === 'user-a' }, {
      set: async (key, value) => { states.set(key, value); },
      call: async (_command, key) => { const value = states.get(key) ?? null; states.delete(key); return value; },
    });
    const authorization = await github.start('org-a', 'user-a');
    const authUrl = new URL(authorization.url);
    assert.equal(authUrl.hostname, 'github.com');
    assert.equal(authUrl.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(authUrl.searchParams.get('code_challenge')?.length, 43);
    const state = authUrl.searchParams.get('state');
    assert.ok(state);
    global.fetch = async (url) => {
      if (url === 'https://github.com/login/oauth/access_token') return { ok: true, json: async () => ({ access_token: 'ghu_test', refresh_token: 'ghr_test', expires_in: 28800 }) };
      if (url === 'https://api.github.com/user') return { ok: true, json: async () => ({ login: 'test-user' }) };
      if (url.includes('/user/installations?')) return { ok: true, json: async () => ({ installations: [{ id: 1 }] }) };
      if (url.includes('/user/installations/1/repositories?')) return { ok: true, json: async () => ({ repositories: [{ full_name: 'owner/repo', private: true }] }) };
      if (url.includes('/repos/owner/repo/issues?')) return { ok: true, json: async () => ([{ number: 7, title: 'Private issue', html_url: 'https://github.com/owner/repo/issues/7', state: 'open' }, { number: 8, pull_request: {}, title: 'PR' }]) };
      throw new Error(`Unexpected GitHub URL: ${url}`);
    };
    await github.callback('test-code', state);
    await assert.rejects(github.callback('test-code', state), 'OAuth state must be one-time');
    assert.deepEqual(await github.status('org-b', 'user-a'), { configured: true, connected: false, login: null });
    assert.deepEqual(await github.status('org-a', 'user-a'), { configured: true, connected: true, login: 'test-user' });
    assert.ok(!githubRows.get('org-a:user-a').encryptedAccessToken.includes('ghu_test'), 'GitHub token stored in plaintext');
    assert.deepEqual(await github.repositories('org-a', 'user-a'), [{ fullName: 'owner/repo', private: true }]);
    assert.deepEqual(await github.issues('org-a', 'user-a', 'owner', 'repo'), [{ number: 7, title: 'Private issue', url: 'https://github.com/owner/repo/issues/7', state: 'open' }]);
    await assert.rejects(github.issues('org-a', 'user-a', 'other', 'repo'));
    await assert.rejects(github.repositories('org-b', 'user-a'));
  } finally {
    global.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.INTEGRATIONS_ENCRYPTION_KEY;
    else process.env.INTEGRATIONS_ENCRYPTION_KEY = previousKey;
    for (const [name, value] of Object.entries(previousGithubEnv)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
  console.log('Integrations verified: Slack validation and tenant delivery; GitHub OAuth state, token encryption, repository scope, and issue filtering');
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
