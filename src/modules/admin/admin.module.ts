import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { User } from '../users/user.entity';
import { Parcel } from '../parcels/parcel.entity';
import { ParcelTracking } from '../parcels/parcel-tracking.entity';
import { ParcelsService } from '../parcels/parcels.service';
import { SocketModule } from '../socket/socket.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Parcel, ParcelTracking]),
    SocketModule,
    SettingsModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, ParcelsService],
})
export class AdminModule {}
