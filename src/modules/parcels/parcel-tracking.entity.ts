import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Parcel } from './parcel.entity';
import { ParcelStatus } from '../../common/enums';

@Entity('parcel_tracking')
export class ParcelTracking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Parcel, (parcel) => parcel.tracking)
  @JoinColumn({ name: 'parcelId' })
  parcel: Parcel;

  @Column()
  parcelId: string;

  @Column({
    type: 'enum',
    enum: ParcelStatus,
  })
  status: ParcelStatus;

  @Column({ nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ nullable: true })
  updatedBy: string;

  @CreateDateColumn()
  createdAt: Date;
}
