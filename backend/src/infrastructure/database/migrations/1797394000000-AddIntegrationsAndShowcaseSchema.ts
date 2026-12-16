import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIntegrationsAndShowcaseSchema1797394000000 implements MigrationInterface {
  name = 'AddIntegrationsAndShowcaseSchema1797394000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "tasks" ADD COLUMN "github_issue_url" varchar(500)');
    await queryRunner.query(`CREATE TABLE "slack_connections" (
      "organization_id" uuid PRIMARY KEY REFERENCES "organizations"("id") ON DELETE CASCADE,
      "encrypted_webhook" text NOT NULL,
      "updated_at" timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE "github_connections" (
      "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
      "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "github_login" varchar(255) NOT NULL,
      "encrypted_access_token" text NOT NULL,
      "encrypted_refresh_token" text,
      "access_expires_at" timestamptz,
      "updated_at" timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY ("organization_id", "user_id")
    )`);
    await queryRunner.query(`CREATE TABLE "showcase_reviews" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "slug" varchar(80) NOT NULL UNIQUE,
      "review_type" varchar(24) NOT NULL CHECK ("review_type" IN ('planning', 'collaboration', 'delivery')),
      "perspective" varchar(80) NOT NULL,
      "headline" varchar(120) NOT NULL,
      "quote" text NOT NULL CHECK (char_length("quote") BETWEEN 40 AND 2000),
      "reviewer_name" varchar(100),
      "reviewer_title" varchar(100),
      "reviewer_organization" varchar(120),
      "submitted_by_user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
      "is_sample" boolean NOT NULL DEFAULT false,
      "approved_at" timestamptz,
      "consent_recorded_at" timestamptz,
      "display_order" smallint NOT NULL CHECK ("display_order" BETWEEN 1 AND 100)
    )`);
    await queryRunner.query('CREATE UNIQUE INDEX "UQ_showcase_review_submitter" ON "showcase_reviews" ("submitted_by_user_id") WHERE "submitted_by_user_id" IS NOT NULL');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "showcase_reviews"');
    await queryRunner.query('DROP TABLE "github_connections"');
    await queryRunner.query('DROP TABLE "slack_connections"');
    await queryRunner.query('ALTER TABLE "tasks" DROP COLUMN "github_issue_url"');
  }
}
