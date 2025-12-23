import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdatePricingDto {
  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  pricePerKm?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  pricePerKg?: number;
}
