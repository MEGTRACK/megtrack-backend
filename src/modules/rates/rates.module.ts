import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RatesController } from './rates.controller.js';
import { RatesService } from './rates.service.js';
import { RateSheet, RateSheetSchema } from './schemas/rate-sheet.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RateSheet.name, schema: RateSheetSchema },
    ]),
  ],
  controllers: [RatesController],
  providers: [RatesService],
  exports: [RatesService],
})
export class RatesModule {}