import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { ParcelSize, ParcelType, PaymentMethod } from '../../../common/enums';

export class CreateParcelDto {
  @IsString()
  pickupAddress: string;

  @IsNumber()
  pickupLatitude: number;

  @IsNumber()
  pickupLongitude: number;

  @IsString()
  pickupPhone: string;

  @IsString()
  pickupContactName: string;

  @IsString()
  deliveryAddress: string;

  @IsNumber()
  deliveryLatitude: number;

  @IsNumber()
  deliveryLongitude: number;

  @IsString()
  deliveryPhone: string;

  @IsString()
  deliveryContactName: string;

  @IsEnum(ParcelSize)
  size: ParcelSize;

  @IsEnum(ParcelType)
  type: ParcelType;

  @IsNumber()
  @IsOptional()
  @Min(0)
  weight?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
