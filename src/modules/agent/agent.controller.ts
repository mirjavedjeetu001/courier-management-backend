import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AgentService } from './agent.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../../common/enums';

@Controller('agent')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.AGENT)
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get('parcels')
  getAssignedParcels(@CurrentUser() user: any) {
    return this.agentService.getAssignedParcels(user.id);
  }

  @Get('parcels/:id')
  getParcelDetails(@Param('id') id: string, @CurrentUser() user: any) {
    return this.agentService.getParcelDetails(id, user.id);
  }
}
