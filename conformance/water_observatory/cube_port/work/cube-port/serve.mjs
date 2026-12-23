// scratch static server for the cube-port prototype: reads the worktree, writes nothing.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
const W = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs';
const P = '/tmp/claude-0/s/139123152730/scratchpad/work/cube-port/proto';
const K = '/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.png': 'image/png' };
createServer(async (q, s) => {
  try {
    let u = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
    let f;
    if (u === '/cube/kernel.wasm') f = K;
    else if (u.startsWith('/cube/')) f = P + u.slice(5);
    else if (u.startsWith('/holon-draw/')) f = W + u;
    else { s.writeHead(404); s.end(); return; }
    if (f.endsWith('/')) f += 'index.html';
    const b = await readFile(f);
    s.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(b);
  } catch (e) { s.writeHead(404); s.end(String(e)); }
}).listen(8791, '127.0.0.1', () => console.log('cube-port proto on 8791'));
