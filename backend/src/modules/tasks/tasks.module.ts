import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsModule } from '../projects/projects.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { UsersModule } from '../users/users.module';
import { TasksController } from './controllers/tasks.controller';
import { TasksService } from './services/tasks.service';
import { TasksRepository } from './repositories/tasks.repository';
import { Task } from './entities/task.entity';
import { IntegrationsModule } from '../integrations/integrations.module';
import { TaskAttachment } from './entities/task-attachment.entity';
import { TaskAttachmentsController } from './controllers/task-attachments.controller';
import { TaskAttachmentsService } from './services/task-attachments.service';
import { LocalStorageService } from '../../infrastructure/storage';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, TaskAttachment]),
    ProjectsModule,
    OrganizationsModule,
    UsersModule,
    IntegrationsModule,
  ],
  controllers: [TasksController, TaskAttachmentsController],
  providers: [TasksService, TasksRepository, TaskAttachmentsService, LocalStorageService],
  exports: [TasksService],
})
export class TasksModule {}
