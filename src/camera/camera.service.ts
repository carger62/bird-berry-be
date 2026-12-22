import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StreamHealthResponse, StreamResponse } from './camera.interface.js';

@Injectable()
export class CameraService {
  private readonly healthApiUrl: string;
  private readonly hlsPath: string;

  constructor(private readonly configService: ConfigService) {
    this.healthApiUrl = this.configService.get<string>(
      'MEDIAMTX_API_URL',
      'http://127.0.0.1:9997',
    );

    this.hlsPath = this.configService.get<string>(
      'MEDIAMTX_HLS_PATH',
      '/cam/index.m3u8',
    );
  }

  postStream(): StreamResponse {
    return {
      hlsPath: this.hlsPath,
    };
  }

  async getStreamHealth(): Promise<StreamHealthResponse> {
    try {
      const response = await fetch(`${this.healthApiUrl}/v3/paths/get/cam`, {
        signal: AbortSignal.timeout(3000),
      });

      if (response.status === 404) {
        return {
          status: 'unavailable',
          ready: false,
        };
      }

      if (!response.ok) {
        return {
          status: 'unknown',
          ready: false,
        };
      }

      const path = await response.json();

      return {
        status: 'available',
        ready: path.ready === true,
      };
    } catch (error) {
      return {
        status: 'unknown',
        ready: false,
      };
    }
  }
}
