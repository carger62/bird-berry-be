import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StorageModule as NestStorageModule } from '@nestjs/storage';
import { CameraModule } from './camera/camera.module.js';
import { GalleryModule } from './gallery/gallery.module.js';
import { RecordingsModule } from './recordings/recordings.module.js';
import { SensorModule } from './sensor/sensor.module.js';
import { createStorageOptions } from './storage/storage.config.js';
import { StorageModule } from './storage/storage.module.js';
import { TelegramModule } from './telegram/telegram.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    NestStorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createStorageOptions,
    }),
    CameraModule,
    RecordingsModule,
    StorageModule,
    SensorModule,
    TelegramModule,
    GalleryModule,
  ],
})
export class AppModule {}
