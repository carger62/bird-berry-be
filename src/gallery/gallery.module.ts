import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { StorageService } from '../storage/storage.service.js';
import { GalleryController } from './gallery.controller.js';
import { GalleryService } from './gallery.service.js';

@Module({
  imports: [StorageModule],
  controllers: [GalleryController],
  providers: [GalleryService, StorageService],
})
export class GalleryModule {}
