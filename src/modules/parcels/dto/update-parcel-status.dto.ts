import { IsEnum, IsString, IsOptional, IsNumber } from 'class-validator';
import { ParcelStatus } from '../../../common/enums';

export class UpdateParcelStatusDto {
  @IsEnum(ParcelStatus)
  status: ParcelStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsString()
  @IsOptional()
  deliveryProofImage?: string;
}
