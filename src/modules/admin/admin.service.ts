import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User } from '../users/user.entity';
import { Parcel } from '../parcels/parcel.entity';
import { ParcelStatus, PaymentMethod, UserRole } from '../../common/enums';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
  ) {}

  async getDashboardMetrics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Daily bookings
    const dailyBookings = await this.parcelRepository.count({
      where: {
        createdAt: Between(today, tomorrow),
      },
    });

    // Failed deliveries
    const failedDeliveries = await this.parcelRepository.count({
      where: { status: ParcelStatus.FAILED },
    });

    // COD amounts
    const codParcels = await this.parcelRepository
      .createQueryBuilder('parcel')
      .select('SUM(parcel.codAmount)', 'total')
      .where('parcel.paymentMethod = :method', { method: PaymentMethod.COD })
      .andWhere('parcel.isPaid = :isPaid', { isPaid: false })
      .getRawOne();

    // Total parcels by status
    const parcelsByStatus = await this.parcelRepository
      .createQueryBuilder('parcel')
      .select('parcel.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('parcel.status')
      .getRawMany();

    // Total users
    const totalCustomers = await this.userRepository.count({ where: { role: UserRole.CUSTOMER } });
    const totalAgents = await this.userRepository.count({ where: { role: UserRole.AGENT } });

    // Revenue metrics
    const revenueData = await this.parcelRepository
      .createQueryBuilder('parcel')
      .select('SUM(parcel.amount)', 'totalRevenue')
      .addSelect('SUM(CASE WHEN parcel.isPaid = true THEN parcel.amount ELSE 0 END)', 'paidRevenue')
      .getRawOne();

    return {
      dailyBookings,
      failedDeliveries,
      pendingCODAmount: parseFloat(codParcels.total) || 0,
      parcelsByStatus,
      totalCustomers,
      totalAgents,
      totalRevenue: parseFloat(revenueData.totalRevenue) || 0,
      paidRevenue: parseFloat(revenueData.paidRevenue) || 0,
    };
  }

  async getAllUsers(role?: string) {
    const where = role ? { role: role as UserRole } : {};
    return this.userRepository.find({
      where,
      select: ['id', 'email', 'fullName', 'phone', 'role', 'address', 'isActive', 'createdAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAllParcels(status?: ParcelStatus) {
    const where = status ? { status } : {};
    return this.parcelRepository.find({
      where,
      relations: ['customer', 'agent'],
      order: { createdAt: 'DESC' },
    });
  }

  async exportParcelsReport(format: 'json' | 'csv') {
    const parcels = await this.parcelRepository.find({
      relations: ['customer', 'agent'],
      order: { createdAt: 'DESC' },
    });

    if (format === 'csv') {
      return this.convertToCSV(parcels);
    }

    return parcels;
  }

  private convertToCSV(parcels: Parcel[]): string {
    const headers = [
      'Tracking Number',
      'Customer',
      'Agent',
      'Status',
      'Pickup Address',
      'Delivery Address',
      'Size',
      'Type',
      'Payment Method',
      'Amount',
      'Created At',
    ];

    const rows = parcels.map((p) => [
      p.trackingNumber,
      p.customer?.fullName || 'N/A',
      p.agent?.fullName || 'Unassigned',
      p.status,
      p.pickupAddress,
      p.deliveryAddress,
      p.size,
      p.type,
      p.paymentMethod,
      p.amount,
      p.createdAt.toISOString(),
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }
}
