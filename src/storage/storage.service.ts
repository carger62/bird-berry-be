import { Injectable } from '@nestjs/common';
import { Storage, StorageBody } from '@nestjs/storage';

@Injectable()
export class StorageService {
  constructor(private readonly storage: Storage) {}

  async readRecordings(diskName: string) {
    const disk = this.storage.disk(diskName);
    const list = await disk.list();
    return list;
  }

  async readRecording(diskName: string, key: string) {
    const disk = this.storage.disk(diskName);
    const recording = await disk.get(key);
    return recording;
  }

  async readRecordingStat(diskName: string, key: string) {
    const disk = this.storage.disk(diskName);

    const stat = await disk.stat(key);
    return stat;
  }

  async uploadRecording(diskName: string, key: string, body: StorageBody) {
    const disk = this.storage.disk(diskName);
    const result = await disk.put(key, body);
    return result;
  }

  async deleteRecording(diskName: string, key: string): Promise<void> {
    const disk = this.storage.disk(diskName);
    await disk.delete(key);
  }

  async getPresignedUrl(diskName: string, key: string) {
    const disk = this.storage.disk(diskName);
    const url = await disk.signedUrl(key);
    return url;
  }
}
