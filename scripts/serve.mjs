// A small static server for dist/. `npm run serve`, or import { serve } in a check.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve as resolvePath, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };

export function serve(port = 0, folder = dist) {
  const dist = resolvePath(folder) + sep;
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    let file = join(dist, normalize(path));
    let status = 200;
    if (!file.startsWith(dist)) file = join(dist, '404.html');
    let body;
    try {
      body = await readFile(file);
    } catch {
      status = 404;
      file = join(dist, '404.html');
      body = await readFile(file).catch(() => 'Not found');
    }
    const type = TYPES[extname(file)] || 'application/octet-stream';
    const headers = { 'content-type': type, 'cache-control': /\/assets\/(img|fonts)\//.test(file) ? 'public, max-age=31536000' : 'no-cache' };
    if (/text|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      body = gzipSync(body);
      headers['content-encoding'] = 'gzip';
    }
    res.writeHead(status, headers).end(body);
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() })));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await serve(Number(process.argv[2]) || 4173, process.argv[3]);
  console.log(`Serving ${process.argv[3] || 'dist/'} at ${url}  (Ctrl+C to stop)`);
}
