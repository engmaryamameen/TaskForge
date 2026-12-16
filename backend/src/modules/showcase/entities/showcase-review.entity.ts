import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type ShowcaseReviewType = 'planning' | 'collaboration' | 'delivery';

@Entity('showcase_reviews')
export class ShowcaseReview {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 80, unique: true })
  slug!: string;

  @Column({ name: 'review_type', type: 'varchar', length: 24 })
  reviewType!: ShowcaseReviewType;

  @Column({ type: 'varchar', length: 80 })
  perspective!: string;

  @Column({ type: 'varchar', length: 120 })
  headline!: string;

  @Column({ type: 'text' })
  quote!: string;

  @Column({ name: 'reviewer_name', type: 'varchar', length: 100, nullable: true })
  reviewerName!: string | null;

  @Column({ name: 'reviewer_title', type: 'varchar', length: 100, nullable: true })
  reviewerTitle!: string | null;

  @Column({ name: 'reviewer_organization', type: 'varchar', length: 120, nullable: true })
  reviewerOrganization!: string | null;

  @Column({ name: 'submitted_by_user_id', type: 'uuid', nullable: true })
  submittedByUserId!: string | null;

  @Column({ name: 'is_sample', type: 'boolean', default: false })
  isSample!: boolean;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt!: Date | null;

  @Column({ name: 'consent_recorded_at', type: 'timestamptz', nullable: true })
  consentRecordedAt!: Date | null;

  @Column({ name: 'display_order', type: 'smallint' })
  displayOrder!: number;
}
