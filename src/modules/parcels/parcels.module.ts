import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParcelsService } from './parcels.service';
import { ParcelsController } from './parcels.controller';
import { Parcel } from './parcel.entity';
import { ParcelTracking } from './parcel-tracking.entity';
import { User } from '../users/user.entity';
import { SocketModule } from '../socket/socket.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Parcel, ParcelTracking, User]),
    SocketModule,
    SettingsModule,
  ],
  controllers: [ParcelsController],
  providers: [ParcelsService],
  exports: [ParcelsService],
})
export class ParcelsModule {}
