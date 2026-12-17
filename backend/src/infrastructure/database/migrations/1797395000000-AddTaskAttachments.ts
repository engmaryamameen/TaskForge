import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTaskAttachments1797395000000 implements MigrationInterface {
  name = 'AddTaskAttachments1797395000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "task_attachments" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
      "task_id" uuid NOT NULL REFERENCES "tasks"("id") ON DELETE CASCADE,
      "uploaded_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "file_name" varchar(180) NOT NULL,
      "content_type" varchar(80) NOT NULL,
      "byte_size" integer NOT NULL CHECK ("byte_size" > 0 AND "byte_size" <= 5242880),
      "storage_key" varchar(180) NOT NULL UNIQUE,
      "created_at" timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query('CREATE INDEX "IDX_task_attachments_org_task_created" ON "task_attachments" ("organization_id", "task_id", "created_at")');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "task_attachments"');
  }
}
