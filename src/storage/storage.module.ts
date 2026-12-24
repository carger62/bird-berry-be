import { Module } from '@nestjs/common';
import { StorageService } from './storage.service.js';

@Module({
  controllers: [],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
