import { Controller, Get, Post } from '@nestjs/common';
import type {
  StreamHealthResponse,
  StreamResponse,
} from './camera.interface.js';
import { CameraService } from './camera.service.js';

@Controller('camera')
export class CameraController {
  constructor(private readonly cameraService: CameraService) {}

  @Post('stream')
  postStream(): StreamResponse {
    return this.cameraService.postStream();
  }

  @Get('stream/health')
  getStreamHealth(): Promise<StreamHealthResponse> {
    return this.cameraService.getStreamHealth();
  }
}
