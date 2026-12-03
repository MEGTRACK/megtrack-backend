import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type ContactDocument = HydratedDocument<Contact>;

@Schema({ timestamps: true })
export class Contact {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ default: '' })
  phone: string;

  @Prop({ required: true })
  message: string;

  @Prop({ 
    default: 'new', 
    enum: ['new', 'read', 'replied', 'archived'] 
  })
  status: string;
}

export const ContactSchema = SchemaFactory.createForClass(Contact);