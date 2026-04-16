import { IsNotEmpty, IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Currency } from '@fintech/common';

export class CreatePaymentDto {
  @ApiProperty({ example: 'user-uuid-here', description: 'User ID making the payment' })
  @IsString()
  @IsNotEmpty({ message: 'User ID is required' })
  userId: string;

  @ApiProperty({ example: 5000.00, description: 'Payment amount' })
  @IsNumber()
  @Min(0.01, { message: 'Amount must be greater than 0' })
  amount: number;

  @ApiPropertyOptional({ example: 'INR', description: 'Currency code', enum: ['USD', 'EUR', 'GBP', 'INR'] })
  @IsEnum(Currency)
  @IsOptional()
  currency?: Currency;

  @ApiPropertyOptional({
    example: 'UPI',
    description: 'Payment method type',
    enum: ['CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'UPI', 'WALLET'],
  })
  @IsString()
  @IsOptional()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 'Invoice #1234', description: 'Payment description' })
  @IsString()
  @IsOptional()
  description?: string;
}
