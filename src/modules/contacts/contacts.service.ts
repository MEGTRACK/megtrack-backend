import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contact, ContactDocument } from './schemas/contact.schema.js';
import { CreateContactDto, UpdateContactStatusDto } from './dto/create-contact.dto.js';

@Injectable()
export class ContactsService {
  constructor(
    @InjectModel(Contact.name) private contactModel: Model<ContactDocument>,
  ) {}

  async create(dto: CreateContactDto): Promise<ContactDocument> {
    return this.contactModel.create(dto);
  }

  async findAll(): Promise<ContactDocument[]> {
    return this.contactModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async update(id: string, dto: UpdateContactStatusDto): Promise<ContactDocument> {
    const updated = await this.contactModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Contact not found');
    return updated;
  }

  async remove(id: string) {
    const res = await this.contactModel.findByIdAndDelete(id).lean().exec();
    if (!res) throw new NotFoundException('Contact not found');
    return { ok: true };
  }
}