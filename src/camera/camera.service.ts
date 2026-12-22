import { Injectable } from '@nestjs/common';
import { StreamHealthResponse, StreamResponse } from './camera.interface.js';

@Injectable()
export class CameraService {
  postStream(): StreamResponse {
    return {
      hlsPath: '/cam/index.m3u8',
    };
  }

  getHealth(): StreamHealthResponse {
    return { status: 'available', ready: true };
  }
}
