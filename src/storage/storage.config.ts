import { ConfigService } from '@nestjs/config';
import { LocalDisk, type StorageModuleOptions } from '@nestjs/storage';

export function createStorageOptions(
  config: ConfigService,
): StorageModuleOptions {
  return {
    default: 'recordings',
    disks: {
      recordings: new LocalDisk({
        root: config.get<string>('MOTION_RECORDINGS_DIR', './tmp/recordings'),
      }),
    },
  };
}
