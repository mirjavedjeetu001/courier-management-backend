import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Parcel } from './parcel.entity';
import { ParcelTracking } from './parcel-tracking.entity';
import { User } from '../users/user.entity';
import { CreateParcelDto } from './dto/create-parcel.dto';
import { UpdateParcelStatusDto } from './dto/update-parcel-status.dto';
import { ParcelStatus, UserRole } from '../../common/enums';
import * as QRCode from 'qrcode';
import { SocketGateway } from '../socket/socket.gateway';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class ParcelsService {
  constructor(
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
    @InjectRepository(ParcelTracking)
    private trackingRepository: Repository<ParcelTracking>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private socketGateway: SocketGateway,
    private settingsService: SettingsService,
  ) {}

  async createParcel(userId: string, createParcelDto: CreateParcelDto): Promise<Parcel> {
    // Generate unique tracking number
    const trackingNumber = this.generateTrackingNumber();

    // Calculate distance if coordinates provided
    let distance = 0;
    if (
      createParcelDto.pickupLatitude &&
      createParcelDto.pickupLongitude &&
      createParcelDto.deliveryLatitude &&
      createParcelDto.deliveryLongitude
    ) {
      distance = this.calculateDistance(
        createParcelDto.pickupLatitude,
        createParcelDto.pickupLongitude,
        createParcelDto.deliveryLatitude,
        createParcelDto.deliveryLongitude,
      );
    }

    // Calculate amount using dynamic pricing from settings
    const amount = await this.settingsService.calculatePrice(
      createParcelDto.size,
      createParcelDto.weight,
      distance,
    );

    // Create parcel
    const parcel = this.parcelRepository.create({
      ...createParcelDto,
      customerId: userId,
      trackingNumber,
      amount,
      codAmount: createParcelDto.paymentMethod === 'cod' ? amount : 0,
      status: ParcelStatus.PENDING,
    });

    // Generate QR code
    const qrCode = await QRCode.toDataURL(trackingNumber);
    parcel.qrCode = qrCode;
    parcel.barcode = trackingNumber;

    const savedParcel = await this.parcelRepository.save(parcel);

    // Create initial tracking
    await this.createTracking(savedParcel.id, ParcelStatus.PENDING, 'Parcel booking created', userId);

    return savedParcel;
  }

  async getCustomerParcels(userId: string): Promise<Parcel[]> {
    return this.parcelRepository.find({
      where: { customerId: userId },
      relations: ['agent', 'tracking'],
      order: { createdAt: 'DESC' },
    });
  }

  async getParcelById(id: string, userId?: string): Promise<Parcel> {
    const parcel = await this.parcelRepository.findOne({
      where: { id },
      relations: ['customer', 'agent', 'tracking'],
    });

    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    // If userId is provided, check if user has access
    if (userId && parcel.customerId !== userId && parcel.agentId !== userId) {
      throw new BadRequestException('Access denied');
    }

    return parcel;
  }

  async trackParcel(trackingNumber: string): Promise<Parcel> {
    const parcel = await this.parcelRepository.findOne({
      where: { trackingNumber },
      relations: ['tracking', 'agent'],
    });

    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    return parcel;
  }

  async updateParcelStatus(
    parcelId: string,
    updateDto: UpdateParcelStatusDto,
    userId: string,
  ): Promise<Parcel> {
    const parcel = await this.parcelRepository.findOne({
      where: { id: parcelId },
      relations: ['customer', 'agent'],
    });

    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    // Update parcel status
    parcel.status = updateDto.status;

    if (updateDto.status === ParcelStatus.DELIVERED) {
      parcel.actualDelivery = new Date();
      parcel.isPaid = true;
    }

    if (updateDto.status === ParcelStatus.FAILED) {
      parcel.failureReason = updateDto.notes;
    }

    if (updateDto.deliveryProofImage) {
      parcel.deliveryProofImage = updateDto.deliveryProofImage;
    }

    await this.parcelRepository.save(parcel);

    // Create tracking entry
    await this.createTracking(
      parcelId,
      updateDto.status,
      updateDto.notes,
      userId,
      updateDto.latitude,
      updateDto.longitude,
    );

    // Emit socket event for real-time update
    this.socketGateway.emitParcelStatusUpdate(parcel);

    return parcel;
  }

  async assignAgent(parcelId: string, agentId: string): Promise<Parcel> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    const agent = await this.userRepository.findOne({ where: { id: agentId, role: UserRole.AGENT } });
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    parcel.agentId = agentId;
    parcel.status = ParcelStatus.ASSIGNED;

    await this.parcelRepository.save(parcel);

    await this.createTracking(
      parcelId,
      ParcelStatus.ASSIGNED,
      `Assigned to agent ${agent.fullName}`,
      agentId,
    );

    // Emit socket event
    this.socketGateway.emitParcelAssigned(parcel);

    return parcel;
  }

  private async createTracking(
    parcelId: string,
    status: ParcelStatus,
    notes?: string,
    updatedBy?: string,
    latitude?: number,
    longitude?: number,
  ): Promise<void> {
    const tracking = this.trackingRepository.create({
      parcelId,
      status,
      notes,
      updatedBy,
      latitude,
      longitude,
    });

    await this.trackingRepository.save(tracking);
  }

  private generateTrackingNumber(): string {
    const prefix = 'CPM';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }

  private calculateAmount(size: string): number {
    // Fallback pricing if settings not configured
    const rates = {
      small: 50,
      medium: 100,
      large: 200,
      extra_large: 300,
    };
    return rates[size] || 100;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
