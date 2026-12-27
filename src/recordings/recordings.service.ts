import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { StorageListEntry, StorageWriteResult } from '@nestjs/storage';
import { StorageService } from '../storage/storage.service.js';
import { TelegramService } from '../telegram/telegram.sevice.js';
import { RecordingsScannerService } from './recordings-scanner.service.js';

@Injectable()
export class RecordingsService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(RecordingsService.name);

  private interval?: NodeJS.Timeout;
  private isProcessing = false;
  private pendingRecording?: StorageListEntry;

  constructor(
    private readonly scanner: RecordingsScannerService,
    private readonly storage: StorageService,
    private readonly telegram: TelegramService,
  ) {}

  onApplicationBootstrap(): void {
    this.logger.log('Starting recordings processing');

    void this.processNextRecording();

    this.interval = setInterval(() => {
      void this.processNextRecording();
    }, 10_000);
  }

  onModuleDestroy(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.logger.log('Stopped recordings processing');
    }
  }

  async processNextRecording(): Promise<void> {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;

    try {
      if (!this.pendingRecording) {
        this.pendingRecording = await this.scanner.scanDirectory();
      }

      if (!this.pendingRecording) {
        return;
      }

      const recording = this.pendingRecording;

      this.logger.log(
        `Processing recording: ${recording.key} (${recording.size} bytes)`,
      );

      const result = await this.uploadRecording(recording.key);

      if (!result?.key) {
        this.logger.warn(
          `Upload unsuccessful. Recording will be retried: ${recording.key}`,
        );
        return;
      }

      this.logger.log(
        `Recording successfully uploaded to S3: ${result.key} (${recording.size} bytes)`,
      );

      const deleted = await this.deleteRecording(recording.key);

      if (!deleted) {
        this.logger.warn(
          `Local recording could not be deleted. It will be retried: ${recording.key}`,
        );
        return;
      }

      const videoUrl = await this.storage.getPresignedUrl('s3', recording.key);

      // Notify Telegram users.
      await this.telegram.notifyMotion({
        recordedAt: recording.lastModified,
        videoUrl,
      });

      this.pendingRecording = undefined;
    } catch (error) {
      this.logger.error(
        `Recording processing failed: ${this.getErrorMessage(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    } finally {
      this.isProcessing = false;
    }
  }

  async uploadRecording(key: string): Promise<StorageWriteResult | undefined> {
    try {
      this.logger.log(`Uploading recording to S3: ${key}`);

      const { body } = await this.storage.readRecording('recordings', key);

      if (!body) {
        this.logger.error(
          `Could not read recording from local storage: ${key}`,
        );
        return;
      }

      return await this.storage.uploadRecording('s3', key, body);
    } catch (error) {
      this.logger.error(
        `Failed to upload recording ${key}: ${this.getErrorMessage(error)}`,
        error instanceof Error ? error.stack : undefined,
      );

      return;
    }
  }

  async deleteRecording(key: string): Promise<boolean> {
    try {
      await this.storage.deleteRecording('recordings', key);

      this.logger.log(`Local recording successfully deleted: ${key}`);
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to delete local recording ${key}: ${this.getErrorMessage(error)}`,
        error instanceof Error ? error.stack : undefined,
      );

      return false;
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
