import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { StorageService } from '../storage/storage.service.js';
import { TelegramModule } from '../telegram/telegram.module.js';
import { TelegramService } from '../telegram/telegram.sevice.js';
import { RecordingsScannerService } from './recordings-scanner.service.js';
import { RecordingsService } from './recordings.service.js';

@Module({
  imports: [StorageModule, TelegramModule],
  controllers: [],
  providers: [
    RecordingsService,
    RecordingsScannerService,
    StorageService,
    TelegramService,
  ],
  exports: [],
})
export class RecordingsModule {}
