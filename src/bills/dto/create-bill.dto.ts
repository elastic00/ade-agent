import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBillDto {
  @IsNotEmpty()
  @IsString()
  billNumber: string;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  metadata?: Record<string, any>;
}
