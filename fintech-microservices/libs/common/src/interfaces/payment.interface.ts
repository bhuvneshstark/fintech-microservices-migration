export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethodType {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI',
  WALLET = 'WALLET',
}

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  INR = 'INR',
}

export interface IPayment {
  id: string;
  userId: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  description?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITransaction {
  id: string;
  paymentId: string;
  userId: string;
  amount: number;
  currency: Currency;
  type: 'CREDIT' | 'DEBIT' | 'REFUND';
  status: PaymentStatus;
  gatewayTransactionId?: string;
  description?: string;
  createdAt: Date;
}

export interface IPaymentMethod {
  id: string;
  userId: string;
  type: PaymentMethodType;
  lastFour?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  createdAt: Date;
}

export interface ICreatePaymentRequest {
  userId: string;
  amount: number;
  currency: Currency;
  paymentMethodId?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface IRefundRequest {
  paymentId: string;
  reason?: string;
  amount?: number;
}

export interface IPaymentResponse {
  id: string;
  userId: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITransactionResponse {
  id: string;
  paymentId: string;
  amount: number;
  currency: Currency;
  type: 'CREDIT' | 'DEBIT' | 'REFUND';
  status: PaymentStatus;
  description?: string;
  createdAt: Date;
}
