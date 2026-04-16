import { IsNotEmpty, IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RefundPaymentDto {
  @ApiProperty({ example: 'payment-uuid-here', description: 'Payment ID to refund' })
  @IsString()
  @IsNotEmpty({ message: 'Payment ID is required' })
  paymentId: string;

  @ApiPropertyOptional({ example: 5000.00, description: 'Refund amount (defaults to full amount)' })
  @IsNumber()
  @Min(0.01)
  @IsOptional()
  amount?: number;

  @ApiPropertyOptional({ example: 'Customer requested cancellation', description: 'Reason for refund' })
  @IsString()
  @IsOptional()
  reason?: string;
}
