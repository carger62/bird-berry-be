import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { RecordingsScannerService } from './recordings-scanner.service.js';

@Injectable()
export class RecordingsService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(RecordingsService.name);
  private interval?: NodeJS.Timeout;
  private isProcessing = false;

  constructor(private readonly scanner: RecordingsScannerService) {}

  onApplicationBootstrap(): void {
    this.logger.log('Starting recordings processing');

    void this.registerRecording();

    this.interval = setInterval(() => {
      void this.registerRecording();
    }, 10_000);
  }

  onModuleDestroy(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }

  async registerRecording(): Promise<void> {
    if (this.isProcessing) return;

    this.isProcessing = true;

    try {
      const recording = await this.scanner.scanDirectory();

      if (!recording) return;

      this.logger.log(
        `New recording discovered: ${recording.key} (${recording.size} bytes)`,
      );

      // Upload and further processing will follow.
    } catch (error) {
      this.logger.error(`Recording processing failed: ${String(error)}`);
    } finally {
      this.isProcessing = false;
    }
  }
}
