import { Module } from '@nestjs/common';
import { TelegramService } from './telegram.sevice.js';

@Module({
  imports: [],
  providers: [TelegramService],
  exports: [TelegramService],
})
export class TelegramModule {}
