import { MigrationInterface, QueryRunner } from 'typeorm';

export class OptionalStripeCustomer1779000000000 implements MigrationInterface {
  name = 'OptionalStripeCustomer1779000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "subscriptions" ALTER COLUMN "stripe_customer_id" DROP NOT NULL');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const missing = await queryRunner.query('SELECT COUNT(*)::int AS count FROM "subscriptions" WHERE "stripe_customer_id" IS NULL');
    if (missing[0]?.count > 0) {
      throw new Error('Cannot restore NOT NULL while subscriptions without Stripe customers exist');
    }
    await queryRunner.query('ALTER TABLE "subscriptions" ALTER COLUMN "stripe_customer_id" SET NOT NULL');
  }
}
