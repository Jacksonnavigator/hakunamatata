// Image uploads (admin only) and safe serving of uploaded files.
import express, { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import { UPLOAD_KEY, sniffImageType, type Storage } from '../storage/storage.ts';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 0 },
});

/** Runs multer and converts its errors into HTTP errors (413 for too large). */
const singleImage: RequestHandler = (req, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return next(err.code === 'LIMIT_FILE_SIZE' ? new HttpError(413, 'Image is larger than 5 MB') : new HttpError(400, 'Send one image in the "file" field'));
    }
    next(err);
  });
};

export function uploadsRouter(storage: Storage): Router {
  const router = Router();
  router.post(
    '/',
    singleImage,
    asyncHandler(async (req, res) => {
      if (!req.file) throw new HttpError(400, 'Send one image in the "file" field');
      // Type comes from the file's bytes only. The client's filename, extension and MIME type are ignored.
      const type = sniffImageType(req.file.buffer);
      if (!type) throw new HttpError(400, 'Only JPEG, PNG and WebP images are allowed');
      const stored = await storage.save(req.file.buffer, type);
      res.status(201).json({ data: stored });
    }),
  );
  return router;
}

/**
 * Serves uploaded files. Only server-generated names (UUID + image extension) are served, so
 * traversal or other files in the directory can never be reached; responses carry a locked-down CSP.
 */
export function serveUploads(dir: string): Router {
  const router = Router();
  const files = express.static(dir, { dotfiles: 'deny', index: false, redirect: false, fallthrough: false, immutable: true, maxAge: '365d' });
  router.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
    const name = req.path.slice(1);
    if (!UPLOAD_KEY.test(name)) return res.status(404).json({ error: 'Not found' });
    res.set({ 'Content-Security-Policy': "default-src 'none'; sandbox", 'X-Content-Type-Options': 'nosniff' });
    files(req, res, (err?: unknown) => {
      if (err) res.status(404).json({ error: 'Not found' });
      else next();
    });
  });
  return router;
}
