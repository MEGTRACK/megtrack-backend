import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { PartnersService } from './partners.service.js';
import { CreatePartnerDto, UpdatePartnerStatusDto } from './dto/create-partner.dto.js';

@Controller('partners')
export class PartnersController {
  constructor(private readonly partners: PartnersService) {}

  @Post()
  create(@Body() dto: CreatePartnerDto) {
    return this.partners.create(dto);
  }

  @Get()
  findAll() {
    return this.partners.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePartnerStatusDto) {
    return this.partners.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.partners.remove(id);
  }
}