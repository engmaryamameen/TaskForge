import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { LocalStorageService } from '../../../infrastructure/storage';
import { Role } from '../../../shared/enums';
import { TaskAttachment } from '../entities/task-attachment.entity';
import { TasksService } from './tasks.service';

const MAX_SIZE = 5 * 1024 * 1024;
const MAX_PER_TASK = 20;

function supportedType(file: Express.Multer.File): string | null {
  const b = file.buffer;
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (b.length >= 3 && b.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'image/jpeg';
  if (b.length >= 5 && b.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  if (file.mimetype === 'text/plain' && !b.includes(0) && new TextDecoder('utf-8', { fatal: true }).decode(b)) return 'text/plain';
  return null;
}

@Injectable()
export class TaskAttachmentsService {
  constructor(
    @InjectRepository(TaskAttachment) private readonly repo: Repository<TaskAttachment>,
    private readonly tasksService: TasksService,
    private readonly storage: LocalStorageService,
  ) {}

  async list(taskId: string, organizationId: string) {
    await this.tasksService.findOne(taskId, organizationId);
    const files = await this.repo.find({ where: { taskId, organizationId }, order: { createdAt: 'DESC' } });
    return files.map((file) => this.publicFile(file));
  }

  private publicFile(file: TaskAttachment) {
    const { storageKey: _storageKey, ...safe } = file;
    void _storageKey;
    return safe;
  }

  async upload(taskId: string, organizationId: string, userId: string, file?: Express.Multer.File) {
    await this.tasksService.findOne(taskId, organizationId);
    if (!file || !file.buffer?.length || file.size > MAX_SIZE) throw new BadRequestException('Choose a file up to 5 MB');
    const contentType = supportedType(file);
    if (!contentType) throw new BadRequestException('Use a PNG, JPEG, PDF, or plain text file');
    const fileName = Array.from(file.originalname).filter((character) => character !== '/' && character !== '\\' && character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127).join('').trim().slice(0, 180);
    if (!fileName) throw new BadRequestException('File name is required');
    const count = await this.repo.countBy({ taskId, organizationId });
    if (count >= MAX_PER_TASK) throw new BadRequestException('This task already has 20 attachments');
    const storageKey = `${organizationId}/${taskId}/${randomUUID()}`;
    await this.storage.upload(file.buffer, storageKey);
    try {
      const saved = await this.repo.save(this.repo.create({ organizationId, taskId, uploadedBy: userId, fileName, contentType, byteSize: file.size, storageKey }));
      return this.publicFile(saved);
    } catch (error) {
      await this.storage.delete(storageKey).catch(() => undefined);
      throw error;
    }
  }

  async get(taskId: string, attachmentId: string, organizationId: string) {
    await this.tasksService.findOne(taskId, organizationId);
    const attachment = await this.repo.findOneBy({ id: attachmentId, taskId, organizationId });
    if (!attachment) throw new NotFoundException('Attachment not found');
    return attachment;
  }

  async download(taskId: string, attachmentId: string, organizationId: string) {
    const attachment = await this.get(taskId, attachmentId, organizationId);
    const bytes = await this.storage.download(attachment.storageKey);
    return { attachment, bytes };
  }

  async remove(taskId: string, attachmentId: string, organizationId: string, userId: string, role: string) {
    const attachment = await this.get(taskId, attachmentId, organizationId);
    if (attachment.uploadedBy !== userId && role !== Role.ADMIN) throw new ForbiddenException('Only the uploader or an admin can remove this attachment');
    await this.repo.remove(attachment);
    await this.storage.delete(attachment.storageKey).catch(() => undefined);
    return { deleted: true };
  }
}
