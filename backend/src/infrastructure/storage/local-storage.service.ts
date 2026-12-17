import { Injectable } from '@nestjs/common';
import { IStorageService } from './storage.interface';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class LocalStorageService implements IStorageService {
  private readonly basePath = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));

  private resolveKey(key: string): string {
    if (!/^[a-f0-9-]{36}\/[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(key)) {
      throw new Error('Invalid storage key');
    }
    return path.join(this.basePath, key);
  }

  async upload(file: Buffer, key: string): Promise<string> {
    const filePath = this.resolveKey(key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, file);
    return key;
  }

  async download(key: string): Promise<Buffer> {
    const filePath = this.resolveKey(key);
    return fs.readFile(filePath);
  }

  async delete(key: string): Promise<void> {
    const filePath = this.resolveKey(key);
    await fs.unlink(filePath);
  }

  async getSignedUrl(key: string): Promise<string> {
    return `/uploads/${key}`;
  }
}
