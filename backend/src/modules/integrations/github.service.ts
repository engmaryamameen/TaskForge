import { BadRequestException, ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Inject } from '@nestjs/common';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../infrastructure/redis';
import { Membership } from '../organizations/entities/membership.entity';
import { GithubConnection } from './entities/github-connection.entity';

type GithubTokens = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
};

@Injectable()
export class GithubService {
  constructor(
    @InjectRepository(GithubConnection) private readonly connections: Repository<GithubConnection>,
    @InjectRepository(Membership) private readonly memberships: Repository<Membership>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  private configuration() {
    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET;
    const callbackUrl = process.env.GITHUB_APP_CALLBACK_URL;
    if (!clientId || !clientSecret || !callbackUrl || !/^https?:\/\//.test(callbackUrl)) {
      throw new ServiceUnavailableException('GitHub connection is not configured');
    }
    return { clientId, clientSecret, callbackUrl };
  }

  private key(): Buffer {
    const value = process.env.INTEGRATIONS_ENCRYPTION_KEY;
    if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
      throw new ServiceUnavailableException('Integration encryption key is not configured');
    }
    return Buffer.from(value, 'hex');
  }

  private seal(value: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key(), iv);
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64url')).join('.');
  }

  private open(value: string): string {
    const [iv, tag, encrypted] = value.split('.');
    const decipher = createDecipheriv('aes-256-gcm', this.key(), Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64url')), decipher.final()]).toString('utf8');
  }

  async status(organizationId: string, userId: string) {
    const configured = !!(process.env.GITHUB_APP_CLIENT_ID && process.env.GITHUB_APP_CLIENT_SECRET && process.env.GITHUB_APP_CALLBACK_URL && process.env.INTEGRATIONS_ENCRYPTION_KEY);
    const connection = await this.connections.findOneBy({ organizationId, userId });
    return { configured, connected: !!connection, login: connection?.githubLogin ?? null };
  }

  async start(organizationId: string, userId: string) {
    const { clientId, callbackUrl } = this.configuration();
    this.key();
    const state = randomBytes(32).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    await this.redis.set(`github-oauth:${state}`, JSON.stringify({ organizationId, userId, verifier }), 'EX', 600);
    const url = new URL('https://github.com/login/oauth/authorize');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', callbackUrl);
    url.searchParams.set('state', state);
    url.searchParams.set('scope', 'offline_access');
    url.searchParams.set('code_challenge', challenge);
    url.searchParams.set('code_challenge_method', 'S256');
    return { url: url.toString() };
  }

  async callback(code: string, state: string) {
    if (!/^[A-Za-z0-9_-]{40,80}$/.test(state) || !code || code.length > 500) {
      throw new BadRequestException('Invalid GitHub authorization response');
    }
    const saved = await this.redis.call('GETDEL', `github-oauth:${state}`) as string | null;
    if (!saved) throw new BadRequestException('GitHub authorization expired');
    const { organizationId, userId, verifier } = JSON.parse(saved) as { organizationId: string; userId: string; verifier: string };
    if (!await this.memberships.existsBy({ organizationId, userId })) {
      throw new ForbiddenException('Workspace access changed during authorization');
    }
    const { clientId, clientSecret, callbackUrl } = this.configuration();
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: callbackUrl, code_verifier: verifier }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!exchange.ok) throw new BadRequestException('GitHub authorization failed');
    const tokens = await exchange.json() as GithubTokens;
    if (!tokens.access_token || tokens.error) throw new BadRequestException('GitHub authorization failed');
    const profile = await this.githubFetch<{ login: string }>('/user', tokens.access_token);
    if (!profile.login) throw new BadRequestException('GitHub account is unavailable');
    await this.connections.upsert({
      organizationId,
      userId,
      githubLogin: profile.login,
      encryptedAccessToken: this.seal(tokens.access_token),
      encryptedRefreshToken: tokens.refresh_token ? this.seal(tokens.refresh_token) : null,
      accessExpiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null,
    }, ['organizationId', 'userId']);
  }

  async disconnect(organizationId: string, userId: string) {
    await this.connections.delete({ organizationId, userId });
    return { connected: false };
  }

  private async token(organizationId: string, userId: string): Promise<string> {
    const connection = await this.connections.findOneBy({ organizationId, userId });
    if (!connection) throw new BadRequestException('Connect your GitHub account first');
    if (!connection.accessExpiresAt || connection.accessExpiresAt.getTime() > Date.now() + 60_000) {
      return this.open(connection.encryptedAccessToken);
    }
    if (!connection.encryptedRefreshToken) throw new BadRequestException('Reconnect your GitHub account');
    const { clientId, clientSecret } = this.configuration();
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, grant_type: 'refresh_token', refresh_token: this.open(connection.encryptedRefreshToken) }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new BadRequestException('Reconnect your GitHub account');
    const tokens = await response.json() as GithubTokens;
    if (!tokens.access_token) throw new BadRequestException('Reconnect your GitHub account');
    connection.encryptedAccessToken = this.seal(tokens.access_token);
    connection.encryptedRefreshToken = tokens.refresh_token ? this.seal(tokens.refresh_token) : null;
    connection.accessExpiresAt = tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null;
    await this.connections.save(connection);
    return tokens.access_token;
  }

  private async githubFetch<T>(path: string, token: string): Promise<T> {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'User-Agent': 'TaskForge' },
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 401) throw new BadRequestException('Reconnect your GitHub account');
    if (!response.ok) throw new ServiceUnavailableException('GitHub could not load this resource');
    return response.json() as Promise<T>;
  }

  async repositories(organizationId: string, userId: string) {
    const token = await this.token(organizationId, userId);
    const installations = await this.githubFetch<{ installations: Array<{ id: number }> }>('/user/installations?per_page=100', token);
    const pages = await Promise.all(installations.installations.map((installation) => this.githubFetch<{ repositories: Array<{ full_name: string; private: boolean }> }>(`/user/installations/${installation.id}/repositories?per_page=100`, token)));
    return pages.flatMap((page) => page.repositories.map((repository) => ({ fullName: repository.full_name, private: repository.private })));
  }

  async issues(organizationId: string, userId: string, owner: string, repo: string) {
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(repo)) {
      throw new BadRequestException('Invalid repository');
    }
    const accessible = await this.repositories(organizationId, userId);
    if (!accessible.some((item) => item.fullName.toLowerCase() === `${owner}/${repo}`.toLowerCase())) {
      throw new ForbiddenException('Repository is not available to this GitHub connection');
    }
    const token = await this.token(organizationId, userId);
    const issues = await this.githubFetch<Array<{ number: number; title: string; html_url: string; state: string; pull_request?: unknown }>>(`/repos/${owner}/${repo}/issues?state=all&per_page=100`, token);
    return issues.filter((issue) => !issue.pull_request).map(({ number, title, html_url, state }) => ({ number, title, url: html_url, state }));
  }

  async issue(organizationId: string, userId: string, owner: string, repo: string, number: string) {
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(repo) || !/^[1-9][0-9]*$/.test(number)) {
      throw new BadRequestException('Invalid GitHub issue');
    }
    const token = await this.token(organizationId, userId);
    return this.githubFetch<{ title: string; state: string; number: number; pull_request?: unknown }>(`/repos/${owner}/${repo}/issues/${number}`, token);
  }
}
