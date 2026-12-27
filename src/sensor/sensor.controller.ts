import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import type { SensorData } from './sensor.interface.js';
import { SensorService } from './sensor.service.js';

@Controller('sensor')
export class SensorController {
  constructor(private readonly sensor: SensorService) {}

  private readonly logger = new Logger(SensorController.name);

  @Post()
  postSensorData(@Body() data: SensorData) {
    try {
      this.sensor.postSensorData(data);
      this.logger.log('Sensor post success');
    } catch (e) {
      this.logger.log('Sensor post failed', e);
    }
  }

  @Get()
  getSensorData() {
    return this.sensor.getSensorData();
  }

  @Get('history')
  getSensorHisory() {
    return this.sensor.getSensorHistory();
  }
}
