import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CameraModule } from './camera/camera.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CameraModule,
  ],
})
export class AppModule {}
