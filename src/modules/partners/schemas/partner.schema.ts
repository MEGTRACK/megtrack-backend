import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type PartnerDocument = HydratedDocument<Partner>;

@Schema({ timestamps: true })
export class Partner {
  @Prop({ required: true, trim: true })
  company: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @Prop({ default: 'India', trim: true })
  country: string;

  @Prop({ default: '', trim: true })
  cities: string;

  @Prop({
    default: 'Under 1,000',
    enum: ['Under 1,000', '1,000 – 10,000', '10,000 – 50,000', 'Over 50,000'],
  })
  monthlyVolume: string;

  @Prop({
    default: 'Manifest file',
    enum: ['Manifest file', 'API', 'Not sure yet'],
  })
  dataFormat: string;

  @Prop({ default: 'new', enum: ['new', 'contacted', 'onboarding', 'active', 'rejected'] })
  status: string;

  @Prop({ default: '' })
  notes: string;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);