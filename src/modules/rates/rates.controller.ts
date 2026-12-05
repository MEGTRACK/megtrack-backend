import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Req,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { RatesService } from './rates.service.js';
import { CalculateRateDto } from './dto/calculate-rate.dto.js';

@Controller('rates')
export class RatesController {
  constructor(private readonly ratesService: RatesService) {}

  @Post('upload')
  async upload(@Req() req: FastifyRequest) {
    // 1. Get the file from the request
    const data = await req.file();

    if (!data) {
      throw new BadRequestException('No file uploaded');
    }

    // 2. Validate extension/mimetype
    const isExcel =
      /\.(xlsx|xls)$/i.test(data.filename || '') ||
      /spreadsheetml|ms-excel/i.test(data.mimetype || '');

    if (!isExcel) {
      throw new BadRequestException('Only .xlsx / .xls files are accepted');
    }

    // 3. Convert the stream to a buffer
    const buffer = await data.toBuffer();

    // 4. Pass to service
    return this.ratesService.uploadAndReplace(buffer);
  }

  @Get()
  getActive() {
    return this.ratesService.getActive();
  }

  @Post('calculate')
  calculate(@Body() dto: CalculateRateDto) {
    return this.ratesService.calculate(Number(dto.weight), dto.state);
  }

  @Delete()
  clear() {
    return this.ratesService.clearAll();
  }
}
