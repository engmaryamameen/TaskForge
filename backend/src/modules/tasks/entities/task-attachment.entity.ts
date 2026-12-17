import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Task } from './task.entity';

@Entity('task_attachments')
@Index(['organizationId', 'taskId', 'createdAt'])
export class TaskAttachment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId: string;
  @Column({ name: 'task_id', type: 'uuid' }) taskId: string;
  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' }) task: Task;
  @Column({ name: 'uploaded_by', type: 'uuid' }) uploadedBy: string;
  @Column({ name: 'file_name', type: 'varchar', length: 180 }) fileName: string;
  @Column({ name: 'content_type', type: 'varchar', length: 80 }) contentType: string;
  @Column({ name: 'byte_size', type: 'integer' }) byteSize: number;
  @Column({ name: 'storage_key', type: 'varchar', length: 180 }) storageKey: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
}
