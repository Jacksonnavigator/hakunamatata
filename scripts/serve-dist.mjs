// Production-like static server for the prerendered build (no dependencies). It shows how the static
// host must behave, and is what the page checker and Lighthouse run against:
//  - prerendered pages: /path → dist/path/index.html (200)
//  - client-only routes (admin, search, unsubscribe, booking confirmation) → the app shell (200, noindex)
//  - anything else → 404.html with HTTP 404 (noindex)
//  - Brotli/gzip compression for text files; long-lived immutable caching for hashed /assets/*
//  - /api and /uploads proxied to the API
// Usage: node scripts/serve-dist.mjs [--port=4173] [--dist=client/dist] [--api=http://localhost:4000]
import { createServer, request as httpRequest } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants as zlib, gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;
const port = Number(arg('port', 4173));
const dist = join(root, arg('dist', 'client/dist'));
const api = new URL(arg('api', process.env.API_URL ?? 'http://localhost:4000'));
const CLIENT_ONLY = ['/admin', '/search', '/newsletter/unsubscribe', '/book/confirmation'];

const TYPES = {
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

/** Cache policy: hashed build assets forever, HTML always revalidated, photos for a week. */
function cacheControl(urlPath, ext) {
  if (urlPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (ext === '.html') return 'no-cache';
  if (urlPath.startsWith('/images/')) return 'public, max-age=604800';
  return 'public, max-age=3600';
}

const compressed = new Map(); // `${file}:${mtime}:${encoding}` → Buffer
function body(file, encoding) {
  const key = `${file}:${statSync(file).mtimeMs}:${encoding}`;
  if (!compressed.has(key)) {
    const raw = readFileSync(file);
    compressed.set(
      key,
      encoding === 'br' ? brotliCompressSync(raw, { params: { [zlib.BROTLI_PARAM_QUALITY]: 11 } }) : encoding === 'gzip' ? gzipSync(raw, { level: 9 }) : raw,
    );
  }
  return compressed.get(key);
}

function send(req, res, file, status, urlPath) {
  const ext = extname(file);
  const accept = String(req.headers['accept-encoding'] ?? '');
  const encoding = COMPRESSIBLE.has(ext) ? (/\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : null) : null;
  const data = body(file, encoding ?? 'identity');
  res.writeHead(status, {
    'Content-Type': TYPES[ext] ?? 'application/octet-stream',
    'Content-Length': data.length,
    'Cache-Control': cacheControl(urlPath, ext),
    'X-Content-Type-Options': 'nosniff',
    ...(encoding ? { 'Content-Encoding': encoding } : {}),
    ...(COMPRESSIBLE.has(ext) ? { Vary: 'Accept-Encoding' } : {}),
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}

function proxy(req, res) {
  const upstream = httpRequest(
    { hostname: api.hostname, port: api.port, path: req.url, method: req.method, headers: { ...req.headers, host: api.host } },
    (r) => {
      res.writeHead(r.statusCode ?? 502, r.headers);
      r.pipe(res);
    },
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API unavailable' }));
  });
  req.pipe(upstream);
}

const isFile = (p) => existsSync(p) && statSync(p).isFile();

/** Redirect rules from dist/_redirects (re-read on change, so a rebuild needs no restart). */
let redirectCache = { mtime: -1, map: new Map() };
function redirects() {
  const file = join(dist, '_redirects');
  const mtime = existsSync(file) ? statSync(file).mtimeMs : 0;
  if (mtime !== redirectCache.mtime) {
    const map = new Map();
    if (mtime) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        const [from, to, status] = line.trim().split(/\s+/);
        if (from?.startsWith('/') && to) map.set(from, { to, status: Number(status) || 301 });
      }
    }
    redirectCache = { mtime, map };
  }
  return redirectCache.map;
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) return proxy(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end();
    return;
  }
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    path = '/';
  }
  // One URL per page: /safaris/ → /safaris (matches the canonical links).
  if (path.length > 1 && path.endsWith('/')) {
    res.writeHead(301, { Location: path.replace(/\/+$/, '') + url.search }).end();
    return;
  }
  // Redirect rules written by the prerenderer (_redirects: "from to status" per line), e.g.
  // /rate-guide -> /plan-my-safari while prices are hidden. Static hosts read the same file.
  const redirect = redirects().get(path);
  if (redirect) {
    res.writeHead(redirect.status, { Location: redirect.to, 'Cache-Control': 'public, max-age=3600' }).end();
    return;
  }
  const target = normalize(join(dist, path));
  if (!target.startsWith(dist + sep) && target !== dist) {
    res.writeHead(400).end();
    return;
  }
  if (isFile(target)) return send(req, res, target, 200, path);
  if (isFile(join(target, 'index.html'))) return send(req, res, join(target, 'index.html'), 200, `${path}/index.html`);
  if (CLIENT_ONLY.some((p) => path === p || path.startsWith(`${p}/`))) return send(req, res, join(dist, 'spa-fallback.html'), 200, '/index.html');
  return send(req, res, join(dist, '404.html'), 404, '/404.html');
}).listen(port, () => console.log(`[serve-dist] ${dist} on http://localhost:${port} (API ${api.origin})`));
