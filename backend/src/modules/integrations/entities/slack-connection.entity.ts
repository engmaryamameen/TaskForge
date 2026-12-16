import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('slack_connections')
export class SlackConnection {
  @PrimaryColumn({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ name: 'encrypted_webhook', type: 'text' })
  encryptedWebhook: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
