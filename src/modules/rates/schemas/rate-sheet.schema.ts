import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Zone, ZoneSchema } from './zone.schema.js';
import { Rate, RateSchema } from './rate.schema.js';

export type RateSheetDocument = HydratedDocument<RateSheet>;

@Schema({ timestamps: true })
export class RateSheet {
  @Prop({ default: 'MEGTRACK FREIGHT FORWARDER' }) title: string;
  @Prop({ default: 'MEGTRACK FREIGHT FORWARDER' }) companyName: string;
  @Prop({ default: '' }) address: string;
  @Prop({ default: '10 – 12 Business Days' }) transitTime: string;
  @Prop({ default: 'AUD' }) currency: string;

  @Prop({ type: [ZoneSchema], default: [] }) zones: Zone[];
  @Prop({ type: [RateSchema], default: [] }) rates: Rate[];

  @Prop({ default: true }) isActive: boolean;
  @Prop({ default: () => new Date() }) uploadedAt: Date;
}

export const RateSheetSchema = SchemaFactory.createForClass(RateSheet);