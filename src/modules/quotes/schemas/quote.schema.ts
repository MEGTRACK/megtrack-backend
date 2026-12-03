import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type QuoteDocument = HydratedDocument<Quote>;

@Schema({ timestamps: true })
export class Quote {
  @Prop({ required: true })
  name: string;

  @Prop({ default: '' })
  company: string;

  @Prop({ required: true })
  email: string;

  @Prop({ default: '' })
  phone: string;

  @Prop({ required: true })
  fromCity: string;

  @Prop({ required: true })
  toCity: string;

  @Prop({ default: '' })
  state: string;

  @Prop({ required: true })
  weight: number;

  @Prop({ default: '' })
  serviceType: string;

  @Prop({ default: '' })
  notes: string;

  @Prop({ default: '' })
  who: string;

  @Prop({ type: [String], default: [] })
  services: string[];

  @Prop({
    default: 'new',
    enum: ['new', 'contacted', 'quoted', 'closed', 'rejected'],
  })
  status: string;
}

export const QuoteSchema = SchemaFactory.createForClass(Quote);
