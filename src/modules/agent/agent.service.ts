import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Parcel } from '../parcels/parcel.entity';

@Injectable()
export class AgentService {
  constructor(
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
  ) {}

  async getAssignedParcels(agentId: string): Promise<Parcel[]> {
    return this.parcelRepository.find({
      where: { agentId },
      relations: ['customer', 'tracking'],
      order: { createdAt: 'DESC' },
    });
  }

  async getParcelDetails(parcelId: string, agentId: string): Promise<Parcel> {
    return this.parcelRepository.findOne({
      where: { id: parcelId, agentId },
      relations: ['customer', 'tracking'],
    });
  }
}
