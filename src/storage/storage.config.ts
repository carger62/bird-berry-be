import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, type StorageModuleOptions } from '@nestjs/storage';

export function createStorageOptions(
  config: ConfigService,
): StorageModuleOptions {
  return {
    default: 'recordings',
    disks: {
      recordings: new LocalDisk({
        root: config.get<string>('MOTION_RECORDINGS_DIR', './tmp/recordings'),
      }),
      s3: new S3Disk({
        bucket: config.getOrThrow<string>('S3_BUCKET'),
        region: config.get<string>('S3_REGION', 'eu-central-1'),
      }),
    },
  };
}
