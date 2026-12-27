import { Injectable, Logger } from '@nestjs/common';
import { SensorData } from './sensor.interface.js';

@Injectable()
export class SensorService {
  constructor() {}

  private readonly logger = new Logger(SensorService.name);

  private sensorData: SensorData;
  private sensorHistory: SensorData[] = [];

  postSensorData(data: SensorData) {
    this.sensorData = data;
    this.sensorHistory = [...this.sensorHistory, data];

    this.logger.log('Sensor data', this.sensorData);
    this.logger.log('Sensor history', this.sensorHistory);
  }

  getSensorData() {
    return this.sensorData;
  }

  getSensorHistory() {
    return this.sensorHistory;
  }
}
