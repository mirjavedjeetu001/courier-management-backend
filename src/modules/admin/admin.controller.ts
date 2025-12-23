import { Controller, Get, Post, Put, Query, Param, Body, UseGuards, Header } from '@nestjs/common';
import { AdminService } from './admin.service';
import { ParcelsService } from '../parcels/parcels.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, ParcelStatus } from '../../common/enums';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly parcelsService: ParcelsService,
  ) {}

  @Get('dashboard')
  getDashboardMetrics() {
    return this.adminService.getDashboardMetrics();
  }

  @Get('users')
  getAllUsers(@Query('role') role?: string) {
    return this.adminService.getAllUsers(role);
  }

  @Get('parcels')
  getAllParcels(@Query('status') status?: ParcelStatus) {
    return this.adminService.getAllParcels(status);
  }

  @Post('parcels/:id/assign')
  assignAgent(@Param('id') parcelId: string, @Body('agentId') agentId: string) {
    return this.parcelsService.assignAgent(parcelId, agentId);
  }

  @Get('reports/export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="parcels-report.csv"')
  async exportReport(@Query('format') format: 'json' | 'csv' = 'csv') {
    return this.adminService.exportParcelsReport(format);
  }
}
