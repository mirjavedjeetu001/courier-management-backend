import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ParcelStatus, ParcelSize, ParcelType, PaymentMethod } from '../../common/enums';
import { User } from '../users/user.entity';
import { ParcelTracking } from './parcel-tracking.entity';

@Entity('parcels')
export class Parcel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  trackingNumber: string;

  @ManyToOne(() => User, (user) => user.parcels)
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @Column()
  customerId: string;

  @ManyToOne(() => User, (user) => user.assignedParcels, { nullable: true })
  @JoinColumn({ name: 'agentId' })
  agent: User;

  @Column({ nullable: true })
  agentId: string;

  // Pickup Information
  @Column()
  pickupAddress: string;

  @Column({ type: 'decimal', precision: 10, scale: 8 })
  pickupLatitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8 })
  pickupLongitude: number;

  @Column()
  pickupPhone: string;

  @Column()
  pickupContactName: string;

  // Delivery Information
  @Column()
  deliveryAddress: string;

  @Column({ type: 'decimal', precision: 10, scale: 8 })
  deliveryLatitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8 })
  deliveryLongitude: number;

  @Column()
  deliveryPhone: string;

  @Column()
  deliveryContactName: string;

  // Parcel Details
  @Column({
    type: 'enum',
    enum: ParcelSize,
  })
  size: ParcelSize;

  @Column({
    type: 'enum',
    enum: ParcelType,
  })
  type: ParcelType;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  weight: number;

  @Column({ nullable: true })
  description: string;

  // Payment
  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  paymentMethod: PaymentMethod;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  codAmount: number;

  @Column({ default: false })
  isPaid: boolean;

  // Status
  @Column({
    type: 'enum',
    enum: ParcelStatus,
    default: ParcelStatus.PENDING,
  })
  status: ParcelStatus;

  @Column({ nullable: true })
  qrCode: string;

  @Column({ nullable: true })
  barcode: string;

  @Column({ nullable: true })
  failureReason: string;

  @Column({ nullable: true })
  deliveryProofImage: string;

  @Column({ type: 'timestamp', nullable: true })
  estimatedDelivery: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualDelivery: Date;

  @OneToMany(() => ParcelTracking, (tracking) => tracking.parcel)
  tracking: ParcelTracking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
