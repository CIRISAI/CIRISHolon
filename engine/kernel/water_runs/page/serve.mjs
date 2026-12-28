// A server of one folder on this machine alone, for the page's checks: node serve.mjs DIR [PORT] [--index FILE]
// It serves DIR's files with their kinds, and FILE in the place of DIR/index.html where one is named. It prints the
// address and stays until it is stopped.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
const args = process.argv.slice(2), at = args.indexOf('--index'), index = at >= 0 ? resolve(args.splice(at, 2)[1]) : null;
const dir = resolve(args[0] ?? '.'), port = Number(args[1] ?? 8765);
const KIND = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.bin': 'application/octet-stream', '.png': 'image/png' };
createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''), file = path === '/' || path === '/index.html' ? index ?? join(dir, 'index.html') : join(dir, path);
  try { const b = await readFile(file); r.writeHead(200, { 'content-type': KIND[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/ serves ${dir}${index ? `, with ${index} as its index` : ''}`));
