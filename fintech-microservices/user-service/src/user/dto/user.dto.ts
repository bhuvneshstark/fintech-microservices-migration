import { IsNotEmpty, IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ example: '123 MG Road', description: 'Street address' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: 'Jaipur', description: 'City' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Rajasthan', description: 'State' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: '302001', description: 'ZIP / PIN code' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiPropertyOptional({ example: 'India', description: 'Country' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: true, description: 'Set as default address' })
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateAddressDto {
  @ApiPropertyOptional({ example: '123 MG Road', description: 'Street address' })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiPropertyOptional({ example: 'Jaipur', description: 'City' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Rajasthan', description: 'State' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ example: '302001', description: 'ZIP / PIN code' })
  @IsString()
  @IsOptional()
  zipCode?: string;

  @ApiPropertyOptional({ example: 'India', description: 'Country' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: true, description: 'Set as default address' })
  @IsOptional()
  isDefault?: boolean;
}

export class CreateKycDto {
  @ApiProperty({ example: 'AADHAR', description: 'Document type', enum: ['AADHAR', 'PAN', 'PASSPORT', 'VOTER_ID'] })
  @IsString()
  @IsNotEmpty()
  @IsEnum(['AADHAR', 'PAN', 'PASSPORT', 'VOTER_ID'])
  documentType: string;

  @ApiProperty({ example: '1234-5678-9012', description: 'Document number' })
  @IsString()
  @IsNotEmpty()
  documentNumber: string;
}
