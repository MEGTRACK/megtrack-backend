import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Partner, PartnerDocument } from './schemas/partner.schema.js';
import { CreatePartnerDto, UpdatePartnerStatusDto } from './dto/create-partner.dto.js';

@Injectable()
export class PartnersService {
  constructor(
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
  ) {}

  async create(dto: CreatePartnerDto): Promise<PartnerDocument> {
    return this.partnerModel.create({
      company: dto.company,
      name: dto.name,
      email: dto.email,
      country: dto.country ?? 'India',
      cities: dto.cities ?? '',
      monthlyVolume: dto.monthlyVolume ?? 'Under 1,000',
      dataFormat: dto.dataFormat ?? 'Manifest file',
    });
  }

  async findAll(): Promise<PartnerDocument[]> {
    return this.partnerModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async update(id: string, dto: UpdatePartnerStatusDto): Promise<PartnerDocument> {
    const updated = await this.partnerModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Partner not found');
    return updated;
  }

  async remove(id: string) {
    const res = await this.partnerModel.findByIdAndDelete(id).lean().exec();
    if (!res) throw new NotFoundException('Partner not found');
    return { ok: true };
  }
}