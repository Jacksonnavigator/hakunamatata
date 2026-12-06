// Serves the prerendered client build (client/dist) from the API process, so the whole site runs on
// one origin and one port (sharing a preview through a tunnel). Same rules as scripts/serve-dist.mjs
// and docs/prerendering.md:
//  - /path -> dist/path/index.html (200); exact files as they are
//  - client-only routes (admin, search, unsubscribe, booking confirmation) -> the app shell (200)
//  - anything else -> 404.html with HTTP 404
//  - _redirects honoured ("from to status" per line), /path/ -> /path
//  - Brotli/gzip for text files; hashed /assets/* cached for a year, HTML always revalidated
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { brotliCompressSync, constants as zlib, gzipSync } from 'node:zlib';
import type { Request, RequestHandler, Response } from 'express';

const CLIENT_ONLY = ['/admin', '/search', '/newsletter/unsubscribe', '/book/confirmation'];

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.xml', '.txt']);

/** Hashed build assets forever, HTML always revalidated, photos and fonts for a week. */
export function cacheControl(urlPath: string, ext: string): string {
  if (urlPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (ext === '.html') return 'no-cache';
  if (urlPath.startsWith('/images/') || urlPath.startsWith('/fonts/')) return 'public, max-age=604800';
  return 'public, max-age=3600';
}

export function serveClient(distDir: string): RequestHandler {
  const dist = resolve(distDir);
  if (!existsSync(join(dist, 'index.html')) || !existsSync(join(dist, '404.html'))) {
    throw new Error(`CLIENT_DIST_DIR: no prerendered build in ${dist} (run npm run build first)`);
  }
  const isFile = (p: string) => existsSync(p) && statSync(p).isFile();

  const cache = new Map<string, Buffer>(); // `${file}:${mtime}:${encoding}` -> body
  const body = (file: string, encoding: 'br' | 'gzip' | 'identity'): Buffer => {
    const key = `${file}:${statSync(file).mtimeMs}:${encoding}`;
    let data = cache.get(key);
    if (!data) {
      const raw = readFileSync(file);
      data =
        encoding === 'br'
          ? brotliCompressSync(raw, { params: { [zlib.BROTLI_PARAM_QUALITY]: 11 } })
          : encoding === 'gzip'
            ? gzipSync(raw, { level: 9 })
            : raw;
      cache.set(key, data);
    }
    return data;
  };

  let redirectCache: { mtime: number; map: Map<string, { to: string; status: number }> } = { mtime: -1, map: new Map() };
  const redirects = () => {
    const file = join(dist, '_redirects');
    const mtime = existsSync(file) ? statSync(file).mtimeMs : 0;
    if (mtime !== redirectCache.mtime) {
      const map = new Map<string, { to: string; status: number }>();
      if (mtime) {
        for (const line of readFileSync(file, 'utf8').split('\n')) {
          const [from, to, status] = line.trim().split(/\s+/);
          if (from?.startsWith('/') && to) map.set(from, { to, status: Number(status) || 301 });
        }
      }
      redirectCache = { mtime, map };
    }
    return redirectCache.map;
  };

  const send = (req: Request, res: Response, file: string, status: number, urlPath: string) => {
    const ext = extname(file);
    const accept = req.get('accept-encoding') ?? '';
    const encoding = COMPRESSIBLE.has(ext) ? (/\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : null) : null;
    const data = body(file, encoding ?? 'identity');
    res.status(status);
    res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream');
    res.setHeader('Content-Length', data.length);
    res.setHeader('Cache-Control', cacheControl(urlPath, ext));
    if (encoding) res.setHeader('Content-Encoding', encoding);
    if (COMPRESSIBLE.has(ext)) res.setHeader('Vary', 'Accept-Encoding');
    res.end(req.method === 'HEAD' ? undefined : data);
  };

  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (req.path.startsWith('/api/') || req.path === '/api' || req.path.startsWith('/uploads/')) return next();
    let path: string;
    try {
      path = decodeURIComponent(req.path);
    } catch {
      path = '/';
    }
    const search = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    // One URL per page: /safaris/ -> /safaris (matches the canonical links).
    if (path.length > 1 && path.endsWith('/')) {
      res.redirect(301, path.replace(/\/+$/, '') + search);
      return;
    }
    const redirect = redirects().get(path);
    if (redirect) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.redirect(redirect.status, redirect.to);
      return;
    }
    const target = normalize(join(dist, path));
    if (!target.startsWith(dist + sep) && target !== dist) {
      res.status(400).end();
      return;
    }
    if (isFile(target)) return send(req, res, target, 200, path);
    if (isFile(join(target, 'index.html'))) return send(req, res, join(target, 'index.html'), 200, `${path}/index.html`);
    if (CLIENT_ONLY.some((p) => path === p || path.startsWith(`${p}/`))) return send(req, res, join(dist, 'spa-fallback.html'), 200, '/index.html');
    return send(req, res, join(dist, '404.html'), 404, '/404.html');
  };
}
