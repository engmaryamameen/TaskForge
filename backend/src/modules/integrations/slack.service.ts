import { Injectable, ServiceUnavailableException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { SlackConnection } from './entities/slack-connection.entity';

export interface SlackTaskEvent {
  organizationId: string;
  type: string;
  title: string;
  taskId: string;
  status?: string;
}

@Injectable()
export class SlackService {
  constructor(@InjectRepository(SlackConnection) private readonly connections: Repository<SlackConnection>) {}

  private key(): Buffer {
    const value = process.env.INTEGRATIONS_ENCRYPTION_KEY;
    if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
      throw new ServiceUnavailableException('Integration encryption key is not configured');
    }
    return Buffer.from(value, 'hex');
  }

  private validateWebhook(value: string): string {
    let url: URL;
    try { url = new URL(value); } catch { throw new BadRequestException('Enter a valid Slack webhook URL'); }
    if (url.protocol !== 'https:' || url.hostname !== 'hooks.slack.com' || url.port || url.username || url.password || url.search || url.hash || !/^\/services\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/.test(url.pathname)) {
      throw new BadRequestException('Enter a hooks.slack.com incoming webhook URL');
    }
    return url.toString();
  }

  async status(organizationId: string) {
    return { connected: await this.connections.existsBy({ organizationId }) };
  }

  async connect(organizationId: string, webhookUrl: string) {
    const url = this.validateWebhook(webhookUrl);
    const encryptionKey = this.key();
    let testResponse: Response;
    try {
      testResponse = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'TaskForge is connected to this workspace.' }),
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new BadRequestException('Slack could not be reached. Check the webhook URL.');
    }
    if (!testResponse.ok) throw new BadRequestException('Slack rejected the webhook URL.');
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(url, 'utf8'), cipher.final()]);
    const sealed = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64url')).join('.');
    await this.connections.upsert({ organizationId, encryptedWebhook: sealed }, ['organizationId']);
    return { connected: true };
  }

  async disconnect(organizationId: string) {
    await this.connections.delete({ organizationId });
    return { connected: false };
  }

  async sendTaskEvent(event: SlackTaskEvent): Promise<void> {
    const connection = await this.connections.findOneBy({ organizationId: event.organizationId });
    if (!connection) return;
    const [ivPart, tagPart, encryptedPart] = connection.encryptedWebhook.split('.');
    const decipher = createDecipheriv('aes-256-gcm', this.key(), Buffer.from(ivPart, 'base64url'));
    decipher.setAuthTag(Buffer.from(tagPart, 'base64url'));
    const url = Buffer.concat([decipher.update(Buffer.from(encryptedPart, 'base64url')), decipher.final()]).toString('utf8');
    this.validateWebhook(url);
    const action = event.type === 'task.created' ? 'created' : event.type === 'task.deleted' ? 'deleted' : 'updated';
    const safeTitle = event.title.replace(/[<>\n\r]/g, ' ').replace(/@/g, '@\u200b').slice(0, 300);
    const text = `Task ${action}: ${safeTitle}${event.status ? ` · ${event.status}` : ''}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Slack delivery failed (${response.status})`);
  }
}
