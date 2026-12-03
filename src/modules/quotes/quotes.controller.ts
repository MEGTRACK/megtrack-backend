import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { QuotesService } from './quotes.service.js';
import { CreateQuoteDto, UpdateQuoteStatusDto } from './dto/create-quote.dto.js';

@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotes: QuotesService) {}

  @Post()
  create(@Body() dto: CreateQuoteDto) {
    return this.quotes.create(dto);
  }

  @Get()
  findAll() {
    return this.quotes.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateQuoteStatusDto) {
    return this.quotes.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.quotes.remove(id);
  }
}