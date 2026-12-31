
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./public/', import.meta.url));

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2'
};

const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(req.url, 'http://localhost').pathname
    );

    const rel = pathname === '/'
      ? 'index.html'
      : normalize(pathname.replace(/^\/+/, ''));

    const file = join(root, rel);
    const info = await stat(file);

    if (!info.isFile()) throw new Error('Not a file');

    const body = await readFile(file);

    res.writeHead(200, {
      'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream'
    });

    res.end(body);
  } catch {
    res.writeHead(404, {
      'content-type': 'text/plain; charset=utf-8'
    });
    res.end('Halaman atau aset tidak ditemukan.');
  }
});

const port = Number(process.env.PORT || 4173);

server.listen(port, '0.0.0.0', () => {
  console.log(`TripMate berjalan di http://localhost:${port}`);
});