import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Blog, type BlogDocument } from './schemas/blog.schema.js';
import { SEED_BLOGS } from './seed-blogs.js';

@Injectable()
export class BlogsService implements OnModuleInit {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    @InjectModel(Blog.name) private readonly blogModel: Model<BlogDocument>,
  ) {}

  async onModuleInit() {
    try {
      let inserted = 0;
      let upgraded = 0;

      for (const seed of SEED_BLOGS) {
        const existing = await this.blogModel
          .findOne({ slug: seed.slug })
          .exec();

        if (!existing) {
          await this.blogModel.create(seed);
          inserted++;
        } else if (
          Array.isArray(existing.content) &&
          ((existing.content.length < seed.content.length &&
            existing.content.length <= 4) ||
            (existing.content[0] as { text?: string } | undefined)?.text ===
              'SEO setup')
        ) {
          existing.title = seed.title;
          existing.description = seed.description;
          existing.metaTitle = seed.metaTitle;
          existing.metaDescription = seed.metaDescription;
          existing.readTime = seed.readTime;
          existing.publishedDate = seed.publishedDate;
          existing.content = seed.content;
          await existing.save();
          upgraded++;
        }
      }

      if (inserted > 0 || upgraded > 0) {
        this.logger.log(
          `Blogs seed sync complete: ${inserted} inserted, ${upgraded} upgraded`,
        );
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
