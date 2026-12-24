import { Injectable } from '@nestjs/common';
import { Storage } from '@nestjs/storage';

@Injectable()
export class StorageService {
  constructor(private readonly storage: Storage) {}

  async readRecordings(diskName: string) {
    const disk = this.storage.disk(diskName);
    const list = await disk.list();
    return list;
  }

  async readRecordingStat(diskName: string, key: string) {
    const disk = this.storage.disk(diskName);

    const stat = await disk.stat(key);
    return stat;
  }
}
