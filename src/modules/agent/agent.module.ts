import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { Parcel } from '../parcels/parcel.entity';
import { ParcelTracking } from '../parcels/parcel-tracking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Parcel, ParcelTracking])],
  controllers: [AgentController],
  providers: [AgentService],
})
export class AgentModule {}
