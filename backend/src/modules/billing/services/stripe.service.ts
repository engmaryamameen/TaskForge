import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { IBillingProvider } from '../interfaces/billing-provider.interface';
import { AppError } from '../../../shared/errors/app-error';
import { ErrorCodes } from '../../../shared/errors/error-codes';

@Injectable()
export class StripeService implements IBillingProvider {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: InstanceType<typeof Stripe> | null;
  private readonly webhookSecret: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('billing.stripeSecretKey', '');
    this.stripe = apiKey ? new Stripe(apiKey) : null;
    this.webhookSecret = this.configService.get<string>(
      'billing.stripeWebhookSecret',
      '',
    );
  }

  isConfigured(): boolean {
    return this.stripe !== null;
  }

  private getClient(): InstanceType<typeof Stripe> {
    if (!this.stripe) {
      throw new AppError(ErrorCodes.BILLING_NOT_CONFIGURED, 'Paid billing is unavailable', 503);
    }
    return this.stripe;
  }

  async createCustomer(
    email: string,
    name: string,
    metadata: Record<string, string>,
  ): Promise<{ id: string }> {
    const customer = await this.getClient().customers.create({
      email,
      name,
      metadata,
    });
    this.logger.log(`Stripe customer created: ${customer.id}`);
    return { id: customer.id };
  }

  async createCheckoutSession(
    customerId: string,
    priceId: string,
    urls: { success: string; cancel: string },
  ): Promise<{ url: string }> {
    const session = await this.getClient().checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: urls.success,
      cancel_url: urls.cancel,
    });
    return { url: session.url! };
  }

  async createPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<{ url: string }> {
    const session = await this.getClient().billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return { url: session.url };
  }

  constructWebhookEvent(rawBody: Buffer, signature: string): any {
    return this.getClient().webhooks.constructEvent(
      rawBody,
      signature,
      this.webhookSecret,
    );
  }

  async fetchSubscription(subscriptionId: string): Promise<any> {
    return this.getClient().subscriptions.retrieve(subscriptionId);
  }
}
