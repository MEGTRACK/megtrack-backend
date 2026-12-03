import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type BlogDocument = HydratedDocument<Blog>;

@Schema({ timestamps: true })
export class Blog {
  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true })
  category: string;

  @Prop({ default: '🇦🇺' })
  icon: string;

  @Prop({ required: true })
  tag: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ default: '' })
  metaTitle: string;

  @Prop({ default: '' })
  metaDescription: string;

  @Prop({ default: '5 min' })
  readTime: string;

  @Prop({ default: false })
  featured: boolean;

  @Prop({ required: true })
  publishedDate: string;

  @Prop({ default: '' })
  bannerImage: string;

  @Prop({ default: '' })
  bannerImageAlt: string;

  @Prop({ default: '' })
  mobileBannerImage: string;

  @Prop({ default: '' })
  mobileBannerImageAlt: string;

  @Prop({ default: '' })
  previewImage: string;

  @Prop({ default: '' })
  previewImageAlt: string;

  @Prop({
    type: {
      name: { type: String, default: 'MEGTRACK Team' },
      avatarInitials: { type: String, default: 'MT' },
    },
    default: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
  })
  author: {
    name: string;
    avatarInitials: string;
  };

  @Prop({ type: [Object], default: [] })
  content: Record<string, unknown>[];
}

export const BlogSchema = SchemaFactory.createForClass(Blog);
