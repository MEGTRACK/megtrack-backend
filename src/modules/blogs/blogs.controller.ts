import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { BlogsService } from './blogs.service.js';
import type { Blog } from './schemas/blog.schema.js';

@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Get()
  findAll() {
    return this.blogsService.findAll();
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.blogsService.findBySlug(slug);
  }

  @Post()
  create(@Body() data: Partial<Blog>) {
    return this.blogsService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Blog>) {
    return this.blogsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.blogsService.remove(id);
  }
}
