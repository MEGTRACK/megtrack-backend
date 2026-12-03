import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quote, QuoteDocument } from './schemas/quote.schema.js';
import {
  CreateQuoteDto,
  UpdateQuoteStatusDto,
} from './dto/create-quote.dto.js';

@Injectable()
export class QuotesService {
  constructor(
    @InjectModel(Quote.name) private quoteModel: Model<QuoteDocument>,
  ) {}

  async create(dto: CreateQuoteDto): Promise<QuoteDocument> {
    return this.quoteModel.create(dto);
  }

  async findAll(): Promise<QuoteDocument[]> {
    return this.quoteModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async update(id: string, dto: UpdateQuoteStatusDto): Promise<QuoteDocument> {
    const updated = await this.quoteModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Quote not found');
    return updated;
  }

  async remove(id: string) {
    const res = await this.quoteModel.findByIdAndDelete(id).lean().exec();
    if (!res) throw new NotFoundException('Quote not found');
    return { ok: true };
  }
}
