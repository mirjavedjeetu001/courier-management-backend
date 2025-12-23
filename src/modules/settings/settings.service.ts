import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PricingConfig } from './pricing.entity';
import { UpdatePricingDto } from './dto/update-pricing.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(PricingConfig)
    private pricingRepository: Repository<PricingConfig>,
  ) {}

  // Get all pricing configurations
  async getAllPricing(): Promise<PricingConfig[]> {
    return await this.pricingRepository.find({
      where: { isActive: true },
      order: { size: 'ASC' },
    });
  }

  // Get pricing for specific size
  async getPricingBySize(size: string): Promise<PricingConfig | null> {
    return await this.pricingRepository.findOne({
      where: { size, isActive: true },
    });
  }

  // Update pricing (Admin only)
  async updatePricing(
    size: string,
    updateDto: UpdatePricingDto,
  ): Promise<PricingConfig> {
    let pricing = await this.pricingRepository.findOne({ where: { size } });

    if (!pricing) {
      // Create new pricing config if doesn't exist
      pricing = this.pricingRepository.create({
        size,
        ...updateDto,
      });
    } else {
      // Update existing
      pricing.basePrice = updateDto.basePrice;
      if (updateDto.pricePerKm !== undefined)
        pricing.pricePerKm = updateDto.pricePerKm;
      if (updateDto.pricePerKg !== undefined)
        pricing.pricePerKg = updateDto.pricePerKg;
    }

    return await this.pricingRepository.save(pricing);
  }

  // Seed default pricing (called on app initialization)
  async seedDefaultPricing(): Promise<void> {
    const defaults = [
      { size: 'small', basePrice: 50, pricePerKm: 2, pricePerKg: 5 },
      { size: 'medium', basePrice: 100, pricePerKm: 3, pricePerKg: 8 },
      { size: 'large', basePrice: 200, pricePerKm: 4, pricePerKg: 12 },
      { size: 'extra_large', basePrice: 300, pricePerKm: 5, pricePerKg: 15 },
    ];

    for (const config of defaults) {
      const existing = await this.pricingRepository.findOne({
        where: { size: config.size },
      });
      if (!existing) {
        await this.pricingRepository.save(
          this.pricingRepository.create(config),
        );
      }
    }
  }

  // Calculate dynamic price for a parcel
  async calculatePrice(
    size: string,
    weight?: number,
    distance?: number,
  ): Promise<number> {
    const pricingConfig = await this.getPricingBySize(size);

    if (!pricingConfig) {
      // Fallback to basic pricing if not configured
      const fallbackRates = {
        small: 50,
        medium: 100,
        large: 200,
        extra_large: 300,
      };
      return fallbackRates[size] || 100;
    }

    let totalAmount = Number(pricingConfig.basePrice);

    // Add distance-based pricing
    if (distance && Number(pricingConfig.pricePerKm) > 0) {
      totalAmount += distance * Number(pricingConfig.pricePerKm);
    }

    // Add weight-based pricing
    if (weight && Number(pricingConfig.pricePerKg) > 0) {
      totalAmount += weight * Number(pricingConfig.pricePerKg);
    }

    return Math.round(totalAmount * 100) / 100; // Round to 2 decimals
  }
}
