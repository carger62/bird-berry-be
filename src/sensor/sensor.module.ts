import { Module } from '@nestjs/common';
import { SensorController } from './sensor.controller.js';
import { SensorService } from './sensor.service.js';

@Module({
  controllers: [SensorController],
  providers: [SensorService],
})
export class SensorModule {}
