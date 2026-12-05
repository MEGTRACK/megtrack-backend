import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RateDocument = HydratedDocument<Rate>;

@Schema({ _id: false })
export class Rate {
  @Prop({ required: true }) zoneName: string; // "ZONE 1" | "ZONE 2"
  @Prop({ required: true }) zoneGroup: string; // "ORIGIN" | "REST_OF_INDIA"

  @Prop({ required: true }) slabLabel: string; // "0.5", "6 KGS", "21-30 KGS", "Above 100 plus"
  @Prop({ required: true }) weightFrom: number;
  @Prop({ type: Number, default: null }) weightTo: number | null; // null = open-ended

  @Prop({ required: true }) pricePerKg: number; // AUD per kg
  @Prop({ default: 'AUD/kg' }) unit: string;
}

export const RateSchema = SchemaFactory.createForClass(Rate);