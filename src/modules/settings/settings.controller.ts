import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { UpdatePricingDto } from './dto/update-pricing.dto';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // Get all pricing configurations (Admin only)
  @Get('pricing')
  @Roles(UserRole.ADMIN)
  async getAllPricing() {
    return await this.settingsService.getAllPricing();
  }

  // Update pricing (Admin only)
  @Put('pricing/:size')
  @Roles(UserRole.ADMIN)
  async updatePricing(
    @Param('size') size: string,
    @Body() updateDto: UpdatePricingDto,
  ) {
    return await this.settingsService.updatePricing(size, updateDto);
  }
}
