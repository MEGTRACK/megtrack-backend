import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ZoneDocument = HydratedDocument<Zone>;

@Schema({ _id: false })
export class Zone {
  @Prop({ required: true }) // e.g. "ZONE 1", "ZONE 2"
  name: string;

  @Prop({ required: true }) // e.g. "ORIGIN" | "REST_OF_INDIA"
  group: string;

  @Prop({ type: [String], default: [] }) // e.g. ["PB","HR","RJ","GJ","BOM","UP"]
  states: string[];
}

export const ZoneSchema = SchemaFactory.createForClass(Zone);