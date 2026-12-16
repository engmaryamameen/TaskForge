import { Controller, Delete, Get, Param, ParseUUIDPipe, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { OrgScoped } from '../../../common/decorators/org-scoped.decorator';
import { RequestContext } from '../../../shared/interfaces';
import { TaskAttachmentsService } from '../services/task-attachments.service';

@Controller('tasks/:taskId/attachments')
export class TaskAttachmentsController {
  constructor(private readonly attachments: TaskAttachmentsService) {}

  @OrgScoped()
  @Get()
  list(@CurrentUser() user: RequestContext, @Param('taskId', ParseUUIDPipe) taskId: string) {
    return this.attachments.list(taskId, user.organizationId!);
  }

  @OrgScoped()
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 } }))
  upload(@CurrentUser() user: RequestContext, @Param('taskId', ParseUUIDPipe) taskId: string, @UploadedFile() file?: Express.Multer.File) {
    return this.attachments.upload(taskId, user.organizationId!, user.userId, file);
  }

  @OrgScoped()
  @Get(':attachmentId/download')
  async download(
    @CurrentUser() user: RequestContext,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
    @Res() response: Response,
  ) {
    const { attachment, bytes } = await this.attachments.download(taskId, attachmentId, user.organizationId!);
    response.setHeader('Content-Type', attachment.contentType);
    response.setHeader('Content-Length', bytes.length);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`);
    response.send(bytes);
  }

  @OrgScoped()
  @Delete(':attachmentId')
  remove(
    @CurrentUser() user: RequestContext,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
  ) {
    return this.attachments.remove(taskId, attachmentId, user.organizationId!, user.userId, user.role!);
  }
}
