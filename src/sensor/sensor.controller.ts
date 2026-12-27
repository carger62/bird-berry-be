import { Body, Controller, Post } from '@nestjs/common';
import type { SensorData } from './sensor.interface.js';
import { SensorService } from './sensor.service.js';

@Controller('sensor')
export class SensorController {
  constructor(private readonly sensor: SensorService) {}

  @Post()
  postSensorData(@Body() data: SensorData) {
    this.sensor.postSensorData(data);
  }
}
