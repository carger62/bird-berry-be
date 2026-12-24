import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from '../storage/storage.service.js';
import { Recording } from './recordings.interface.js';

interface FileState {
  size: number;
  modifiedAt: number;
  unchangedChecks: number;
}

@Injectable()
export class RecordingsScannerService {
  private readonly logger = new Logger(RecordingsScannerService.name);

  private readonly stabilityChecks = 2;

  private readonly fileStates = new Map<string, FileState>();
  private readonly discoveredFiles = new Set<string>();

  constructor(private readonly storage: StorageService) {}

  async scanDirectory(): Promise<Recording | undefined> {
    try {
      const list = await this.storage.readRecordings('recordings');

      this.logger.log(
        `Scanning recordings: ${list.entries.length} files found`,
      );

      for (const file of list.entries) {
        if (!file.key.toLowerCase().endsWith('.mp4')) continue;
        if (this.discoveredFiles.has(file.key)) continue;

        try {
          const fileStats = await this.storage.readRecordingStat(
            'recordings',
            file.key,
          );

          const modifiedAt = fileStats.lastModified.getTime();
          const previousState = this.fileStates.get(file.key);

          if (
            previousState &&
            previousState.size === fileStats.size &&
            previousState.modifiedAt === modifiedAt
          ) {
            previousState.unchangedChecks++;
          } else {
            this.fileStates.set(file.key, {
              size: fileStats.size,
              modifiedAt,
              unchangedChecks: 0,
            });

            this.logger.debug(`Recording still changing: ${file.key}`);
            continue;
          }

          if (previousState.unchangedChecks < this.stabilityChecks) {
            this.logger.debug(
              `Stability check ${previousState.unchangedChecks}/${this.stabilityChecks}: ${file.key}`,
            );
            continue;
          }

          this.discoveredFiles.add(file.key);
          this.fileStates.delete(file.key);

          const recording: Recording = {
            key: file.key,
            size: fileStats.size,
            lastModified: fileStats.lastModified.getTime(),
          };

          this.logger.log(`Stable recording found: ${file.key}`);

          return recording;
        } catch (error) {
          this.logger.warn(
            `Could not inspect recording ${file.key}: ${String(error)}`,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to scan recordings directory: ${String(error)}`,
      );
    }
  }
}
