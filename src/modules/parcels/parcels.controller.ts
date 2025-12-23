import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  SetMetadata,
} from '@nestjs/common';
import { ParcelsService } from './parcels.service';
import { JwtAuthGuard, IS_PUBLIC_KEY } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateParcelDto } from './dto/create-parcel.dto';
import { UpdateParcelStatusDto } from './dto/update-parcel-status.dto';
import { UserRole } from '../../common/enums';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Controller('parcels')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ParcelsController {
  constructor(private readonly parcelsService: ParcelsService) {}

  @Post()
  @Roles(UserRole.CUSTOMER)
  @HttpCode(HttpStatus.CREATED)
  createParcel(@CurrentUser() user: any, @Body() createParcelDto: CreateParcelDto) {
    return this.parcelsService.createParcel(user.id, createParcelDto);
  }

  @Get('my-parcels')
  @Roles(UserRole.CUSTOMER)
  getMyParcels(@CurrentUser() user: any) {
    return this.parcelsService.getCustomerParcels(user.id);
  }

  @Public()
  @Get('track/:trackingNumber')
  trackParcel(@Param('trackingNumber') trackingNumber: string) {
    return this.parcelsService.trackParcel(trackingNumber);
  }

  @Get(':id')
  getParcelById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.parcelsService.getParcelById(id, user.id);
  }

  @Put(':id/status')
  @Roles(UserRole.AGENT, UserRole.ADMIN)
  updateParcelStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateParcelStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.parcelsService.updateParcelStatus(id, updateStatusDto, user.id);
  }
}
