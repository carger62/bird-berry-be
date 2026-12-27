import { Injectable } from '@nestjs/common';
import { StorageService } from '../storage/storage.service.js';

@Injectable()
export class GalleryService {
  constructor(private readonly storage: StorageService) {}

  async getMotions() {
    const motions = await this.storage.readRecordings('s3');

    // TODO: Thumbnail, generated on AWS

    const mappedMotions = motions.entries.map((m) => ({
      key: m.key,
      date: m.lastModified,
    }));

    return mappedMotions;
  }

  async getMotion(key: string) {
    const url = await this.storage.getPresignedUrl('s3', key);
    return url;
  }
}
