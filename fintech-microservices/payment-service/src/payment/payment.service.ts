import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from './stripe/stripe.service';
import { Currency, PaymentStatus } from '@fintech/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService: StripeService,
  ) {}

  /**
   * Create a new payment and initialize Stripe PaymentIntent.
   */
  async createPayment(dto: CreatePaymentDto) {
    const { clientSecret, paymentIntentId } = await this.stripeService.createPaymentIntent(
      dto.amount,
      dto.currency || Currency.INR,
      dto.userId,
    );

    const payment = await this.prisma.payment.create({
      data: {
        userId: dto.userId,
        amount: dto.amount,
        currency: dto.currency || Currency.INR,
        status: PaymentStatus.PENDING,
        paymentMethod: dto.paymentMethod || 'UPI',
        description: dto.description,
        stripePaymentIntentId: paymentIntentId,
      },
    });

    await this.prisma.transaction.create({
      data: {
        paymentId: payment.id,
        userId: dto.userId,
        amount: dto.amount,
        currency: dto.currency || Currency.INR,
        type: 'DEBIT',
        status: PaymentStatus.PENDING,
        description: dto.description || `Payment of ₹${dto.amount}`,
      },
    });

    this.logger.log(`Payment created: ${payment.id} — ₹${dto.amount} via ${dto.paymentMethod}`);

    return {
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      clientSecret,
      paymentIntentId,
      createdAt: payment.createdAt,
    };
  }

  /**
   * Get a payment by ID.
   */
  async getPayment(paymentId: string, userId?: string) {
    const payment = await this.prisma.payment.findFirst({
      where: userId ? { id: paymentId, userId } : { id: paymentId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException(`Payment ${paymentId} not found`);
    }

    return payment;
  }

  /**
   * List payments for a user with pagination.
   */
  async listPayments(userId: string, page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data: payments,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Process a refund for a payment.
   */
  async refundPayment(dto: RefundPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: dto.paymentId },
    });

    if (!payment) {
      throw new NotFoundException(`Payment ${dto.paymentId} not found`);
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Only completed payments can be refunded');
    }

    const refundAmount = dto.amount || Number(payment.amount);

    if (refundAmount > Number(payment.amount)) {
      throw new BadRequestException('Refund amount cannot exceed payment amount');
    }

    // Process refund via Stripe
    if (payment.stripePaymentIntentId) {
      await this.stripeService.createRefund(
        payment.stripePaymentIntentId,
        refundAmount,
        dto.reason,
      );
    }

    // Update payment status
    const isFullRefund = refundAmount === Number(payment.amount);
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: isFullRefund ? PaymentStatus.REFUNDED : PaymentStatus.PARTIAL_REFUND || PaymentStatus.COMPLETED,
      },
    });

    // Create refund transaction
    const refundTxn = await this.prisma.transaction.create({
      data: {
        paymentId: payment.id,
        userId: payment.userId,
        amount: refundAmount,
        currency: payment.currency,
        type: 'REFUND',
        status: PaymentStatus.COMPLETED,
        description: dto.reason || `Refund for payment ${payment.id}`,
      },
    });

    this.logger.log(`Refund processed: ₹${refundAmount} for payment ${payment.id}`);

    return {
      paymentId: payment.id,
      refundAmount,
      status: isFullRefund ? 'FULLY_REFUNDED' : 'PARTIALLY_REFUNDED',
      transactionId: refundTxn.id,
      refundedAt: refundTxn.createdAt,
    };
  }

  /**
   * Get transactions for a user.
   */
  async getTransactions(userId: string, page = 1, limit = 20, type?: string) {
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      data: transactions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get saved payment methods for a user.
   */
  async getPaymentMethods(userId: string) {
    return this.prisma.paymentMethod.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /**
   * Get payment statistics.
   */
  async getStats(userId?: string) {
    const where = userId ? { userId } : {};

    const [
      totalPayments,
      completedPayments,
      totalRevenue,
      pendingPayments,
      failedPayments,
    ] = await Promise.all([
      this.prisma.payment.count({ where }),
      this.prisma.payment.count({ where: { ...where, status: PaymentStatus.COMPLETED } }),
      this.prisma.payment.aggregate({
        where: { ...where, status: PaymentStatus.COMPLETED },
        _sum: { amount: true },
      }),
      this.prisma.payment.count({ where: { ...where, status: PaymentStatus.PENDING } }),
      this.prisma.payment.count({ where: { ...where, status: PaymentStatus.FAILED } }),
    ]);

    return {
      totalPayments,
      completedPayments,
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingPayments,
      failedPayments,
      successRate: totalPayments > 0
        ? ((completedPayments / totalPayments) * 100).toFixed(1)
        : '0.0',
    };
  }
}
