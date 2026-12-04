// File storage behind an interface so local disk can be swapped for cloud storage later.
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export type ImageType = 'jpg' | 'png' | 'webp';

export interface StoredFile {
  /** storage key, e.g. "3f2c...e1.jpg" */
  key: string;
  /** public URL path, e.g. "/uploads/3f2c...e1.jpg" */
  url: string;
}

export interface Storage {
  save(data: Buffer, ext: ImageType): Promise<StoredFile>;
  remove(key: string): Promise<void>;
}

/** Upload keys are generated server-side: a UUID plus a sniffed extension. Nothing from the client. */
export const UPLOAD_KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export function localDiskStorage(dir: string, publicPrefix = '/uploads'): Storage {
  const root = resolve(dir);
  return {
    async save(data, ext) {
      await mkdir(root, { recursive: true });
      const key = `${randomUUID()}.${ext}`;
      await writeFile(join(root, key), data, { flag: 'wx' });
      return { key, url: `${publicPrefix}/${key}` };
    },
    async remove(key) {
      if (!UPLOAD_KEY.test(key)) throw new Error('Invalid storage key');
      await unlink(join(root, key));
    },
  };
}

/**
 * Identifies JPEG, PNG and WebP by their file signature (magic bytes). Anything else, including
 * SVG, HTML, executables and renamed files, returns null.
 */
export function sniffImageType(buf: Buffer): ImageType | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}
