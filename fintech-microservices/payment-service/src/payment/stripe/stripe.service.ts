import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { Currency, PaymentStatus } from '@fintech/common';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private stripe: Stripe.Client;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (secretKey) {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2024-06-20',
        typescript: true,
      });
    } else {
      this.logger.warn('⚠️ STRIPE_SECRET_KEY not set — Stripe integration will use simulation mode');
    }
  }

  /**
   * Create a Stripe PaymentIntent for a payment.
   */
  async createPaymentIntent(
    amount: number,
    currency: string,
    userId: string,
    metadata?: Record<string, string>,
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    // If Stripe is not configured, simulate
    if (!this.stripe) {
      const simulatedId = `pi_simulated_${Date.now()}`;
      return {
        clientSecret: `simulated_secret_${simulatedId}`,
        paymentIntentId: simulatedId,
      };
    }

    const params: Stripe.PaymentIntentCreateParams = {
      amount: Math.round(amount * 100), // Stripe expects amounts in cents
      currency: currency.toLowerCase(),
      metadata: {
        userId,
        service: 'fintech-payment',
        ...metadata,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    };

    const paymentIntent = await this.stripe.paymentIntents.create(params);

    this.logger.log(
      `Stripe PaymentIntent created: ${paymentIntent.id} for ₹${amount}`,
    );

    return {
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id,
    };
  }

  /**
   * Confirm a PaymentIntent and update the payment status.
   */
  async confirmPayment(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    if (!this.stripe) {
      this.logger.warn('Stripe simulation: payment confirmed');
      return {
        id: paymentIntentId,
        status: 'succeeded',
        amount: 0,
        currency: 'inr',
        metadata: {},
      } as Stripe.PaymentIntent;
    }

    return this.stripe.paymentIntents.retrieve(paymentIntentId);
  }

  /**
   * Create a refund for a payment.
   */
  async createRefund(
    paymentIntentId: string,
    amount?: number,
    reason?: string,
  ): Promise<Stripe.Refund> {
    if (!this.stripe) {
      this.logger.warn('Stripe simulation: refund created');
      return {
        id: `re_simulated_${Date.now()}`,
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : 0,
        status: 'succeeded',
        reason: reason as any,
      } as Stripe.Refund;
    }

    const params: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
      reason: reason ? 'requested_by_customer' : undefined,
    };

    if (amount) {
      params.amount = Math.round(amount * 100);
    }

    const refund = await this.stripe.refunds.create(params);

    this.logger.log(
      `Stripe refund created: ${refund.id} for payment ${paymentIntentId}`,
    );

    return refund;
  }

  /**
   * Handle Stripe webhook events.
   */
  async handleWebhook(rawBody: string, signature: string): Promise<void> {
    if (!this.stripe) {
      this.logger.warn('Stripe simulation: webhook received');
      return;
    }

    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret || '');
    } catch (err) {
      this.logger.error(`Webhook signature verification failed: ${err}`);
      throw new BadRequestException('Invalid webhook signature');
    }

    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'charge.refunded':
        await this.handleChargeRefunded(event.data.object as Stripe.Charge);
        break;
      default:
        this.logger.log(`Unhandled Stripe event type: ${event.type}`);
    }
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const userId = paymentIntent.metadata?.userId;
    if (!userId) return;

    await this.prisma.payment.updateMany({
      where: { stripePaymentIntentId: paymentIntent.id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`Payment succeeded: ${paymentIntent.id} for user ${userId}`);
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    await this.prisma.payment.updateMany({
      where: { stripePaymentIntentId: paymentIntent.id },
      data: { status: 'FAILED' },
    });

    this.logger.log(`Payment failed: ${paymentIntent.id}`);
  }

  private async handleChargeRefunded(charge: Stripe.Charge) {
    if (!charge.payment_intent) return;

    const payment = await this.prisma.payment.findFirst({
      where: { stripePaymentIntentId: charge.payment_intent as string },
    });

    if (payment) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'REFUNDED' },
      });
    }

    this.logger.log(`Charge refunded: ${charge.id}`);
  }
}
