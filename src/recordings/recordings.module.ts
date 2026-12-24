import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { StorageService } from '../storage/storage.service.js';
import { RecordingsScannerService } from './recordings-scanner.service.js';
import { RecordingsService } from './recordings.service.js';

@Module({
  imports: [StorageModule],
  controllers: [],
  providers: [RecordingsService, RecordingsScannerService, StorageService],
  exports: [],
})
export class RecordingsModule {}
