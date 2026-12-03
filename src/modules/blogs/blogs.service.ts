import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Blog, type BlogDocument } from './schemas/blog.schema.js';

const SEED_BLOGS = [
  {
    slug: 'shipping-from-india-to-australia-guide',
    category: 'guides',
    icon: '🇦🇺',
    tag: 'Guides',
    title: 'Shipping from India to Australia: The Complete Guide for Importers (2026)',
    description:
      'Air, sea or courier? How shipping from India to Australia works for businesses: costs, duty, GST, biosecurity, documents and timelines, step by step.',
    metaTitle: 'Shipping from India to Australia: 2026 Importer’s Guide',
    metaDescription:
      'Air, sea or courier? How shipping from India to Australia works for businesses: costs, duty, GST, biosecurity, documents and timelines, step by step.',
    readTime: '9 min',
    featured: true,
    publishedDate: 'January 15, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: Shipping from India to Australia works in five stages. Your supplier’s goods are collected in India, export-cleared, and flown or shipped to an Australian port, cleared by ABF and biosecurity, and delivered to your door. Most goods made in India now enter duty free under ECTA with a valid certificate of origin.',
      },
      {
        type: 'paragraph',
        text: 'This guide is written for Australian businesses that buy from India, such as Indian grocery stores, restaurants, boutiques, wholesalers and online sellers. It also works if you’re sending personal goods.',
        layout: 'none',
      },
      { type: 'heading', style: 'h2', text: 'Courier, air cargo or sea freight from India to Australia?' },
      {
        type: 'table',
        tableData: [
          ['Option', 'Best for', 'Typical shipment', 'Trade-off'],
          ['Courier (express)', 'Samples, documents, urgent small parcels', 'Up to roughly 30–70 kg', 'Fastest door to door; highest cost per kg'],
          ['Air cargo', 'Regular stock: clothing, jewellery, packaged food, homewares', 'Around 45 kg to several hundred kg', 'Fast and predictable; charged on weight or volume'],
          ['Sea freight (LCL / FCL)', 'Heavy or bulky goods: rice, flour, furniture, equipment', 'Pallets to full containers', 'Lowest cost per kg; takes weeks'],
        ],
      },
    ],
  },
  {
    slug: 'customs-clearance-australia',
    category: 'customs',
    icon: '🛃',
    tag: 'Customs',
    title: 'Customs Clearance in Australia for Goods from India: Duty, GST and Timelines',
    description:
      'How customs clearance in Australia works for goods from India: how long it takes, the AUD 1,000 threshold, duty, GST, biosecurity and why goods get held.',
    metaTitle: 'Customs Clearance Australia for Goods from India (2026)',
    metaDescription:
      'How customs clearance in Australia works for goods from India: how long it takes, the AUD 1,000 threshold, duty, GST, biosecurity and why goods get held.',
    readTime: '8 min',
    featured: false,
    publishedDate: 'February 3, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: Every shipment from India is cleared by the Australian Border Force (ABF) for customs/duty/GST and DAFF for biosecurity. Goods worth AUD 1,000 or less use a Self-Assessed Clearance (SAC); goods over AUD 1,000 require a Full Import Declaration (FID).',
      },
    ],
  },
  {
    slug: 'what-you-cant-send-to-australia',
    category: 'customs',
    icon: '🚫',
    tag: 'Customs',
    title: 'What You Can’t Send to Australia from India (and What Needs a Permit)',
    description:
      'Spices, sweets, seeds, medicines, wooden items: what’s banned, restricted or needs a permit when shipping from India to Australia, and how to check first.',
    metaTitle: 'What You Can’t Send to Australia from India (2026 List)',
    metaDescription:
      'Spices, sweets, seeds, medicines, wooden items: what’s banned, restricted or needs a permit when shipping from India to Australia, and how to check first.',
    readTime: '8 min',
    featured: false,
    publishedDate: 'February 12, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: Goods from India fall into three groups—prohibited goods, restricted goods needing a permit, and biosecurity-controlled goods governed by BICON.',
      },
    ],
  },
  {
    slug: 'commercial-invoice-packing-list-guide',
    category: 'guides',
    icon: '📄',
    tag: 'Guides',
    title:
      'Commercial Invoice and Packing List for Australian Customs: A Practical Guide for Goods from India',
    description:
      'What your Indian supplier’s commercial invoice, packing list and ECTA certificate of origin must show to clear Australian customs fast, with field checklists.',
    metaTitle: 'Commercial Invoice & Packing List for Australia from India',
    metaDescription:
      'What your Indian supplier’s commercial invoice, packing list and ECTA certificate of origin must show to clear Australian customs fast, with field checklists.',
    readTime: '7 min',
    featured: false,
    publishedDate: 'February 20, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: To clear goods from India into Australia, you need a commercial invoice, a packing list, and an air waybill or bill of lading—plus an ECTA certificate of origin to claim 0% duty.',
      },
    ],
  },
  {
    slug: 'pack-fragile-items-shipping-to-australia',
    category: 'packing',
    icon: '📦',
    tag: 'Packing',
    title: 'How to Pack Fragile Items for Shipping to Australia: A Biosecurity-Safe Guide',
    description:
      'How to pack fragile items for shipping to Australia: glassware, crockery, brass idols and jars, using packing materials that pass Australian biosecurity.',
    metaTitle: 'How to Pack Fragile Items for Shipping to Australia',
    metaDescription:
      'How to pack fragile items for shipping to Australia: glassware, crockery, brass idols and jars, using packing materials that pass Australian biosecurity.',
    readTime: '6 min',
    featured: false,
    publishedDate: 'March 1, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: Use new double-wall cartons, wrap each item individually, pack box-in-box with at least 5 cm of cushioning on all sides, fill every void, and tape with the H-method. Never use straw, hay, rice husk or used fruit cartons.',
      },
    ],
  },
  {
    slug: 'import-duty-from-india-to-australia',
    category: 'customs',
    icon: '💰',
    tag: 'Customs',
    title: 'Import Duty from India to Australia: 0% Under ECTA (2026 Guide)',
    description:
      'Goods from India now enter Australia duty free under ECTA, if you have a certificate of origin. What you still pay: GST, charges, and a worked example.',
    metaTitle: 'Import Duty from India to Australia: 0% Under ECTA 2026',
    metaDescription:
      'Goods from India now enter Australia duty free under ECTA, if you have a certificate of origin. What you still pay: GST, charges, and a worked example.',
    readTime: '6 min',
    featured: false,
    publishedDate: 'March 10, 2026',
    author: { name: 'MEGTRACK Team', avatarInitials: 'MT' },
    content: [
      {
        type: 'callout',
        text: 'Quick answer: Import duty on Indian-origin goods entering Australia is now 0% under ECTA (100% of tariff lines are tariff-free from 1 January 2026), provided you have a valid ECTA certificate of origin.',
      },
    ],
  },
];

@Injectable()
export class BlogsService implements OnModuleInit {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    @InjectModel(Blog.name) private readonly blogModel: Model<BlogDocument>,
  ) {}

  async onModuleInit() {
    try {
      const count = await this.blogModel.countDocuments().exec();
      if (count === 0) {
        await this.blogModel.insertMany(SEED_BLOGS);
        this.logger.log(`Seeded ${SEED_BLOGS.length} default blog articles`);
      }
    } catch (error) {
      this.logger.error(
        'Failed to seed default blog articles',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  findAll() {
    return this.blogModel.find().sort({ createdAt: -1 }).exec();
  }

  async findBySlug(slug: string) {
    const blog = await this.blogModel.findOne({ slug }).exec();
    if (!blog) throw new NotFoundException('Blog post not found');
    return blog;
  }

  create(data: Partial<Blog>) {
    return this.blogModel.create(data);
  }

  async update(id: string, data: Partial<Blog>) {
    const updated = await this.blogModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Blog post not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.blogModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Blog post not found');
    return { ok: true };
  }
}
