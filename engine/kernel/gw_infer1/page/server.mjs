// page/server.mjs: the page's static server (README 6.1; stake section 7, "The clock" and "Placement and load";
// stake section 8, G6, G9 and G10's P10c). Node only.
//
//   taskset -c 0,1 nice -n 19 node page/server.mjs --root engine/kernel/gw_infer1 --routes <routes.json>
//        --store <dir> --log <fetch.jsonl> --putlog <put.jsonl> [--port 0]
//
// First line on standard output: {"port": <n>}. It prints nothing else, so no clock reading leaves it (README 8).
// It imports no file of the instrument by a relative path, so that a plant copy of this one file (lib/plant.mjs, P9
// and P10c, README 9.0) runs as it stands; the path functions come from lib/paths.mjs under --root (README
// conventions: $S from GW_INFER1_SCRATCH through lib/paths.mjs, repository paths from the worktree root). The plant
// markers are comments on two lines only: `// PLANT-P10c` on the line that sets the COEP header, `// PLANT-P9` on
// the line that sets Cache-Control (README 6.1, 9.0); the committed server carries no plant code.

import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, isAbsolute, join, normalize, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usage = 'usage: node page/server.mjs --root <dir> --routes <routes.json> --store <dir> --log <fetch.jsonl> '
  + '--putlog <put.jsonl> [--port 0]';

// README 6.1: the content type by extension.
const TYPES = Object.freeze({ '.wasm': 'application/wasm', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.html': 'text/html', '.json': 'application/json' });
const typeOf = (p) => TYPES[extname(p)] ?? 'application/octet-stream';

// README 1 and 6.1: the U files the page loads from --root. /page/ serves the page host only (server.mjs and
// driver.mjs are Node files); /lib/ the two shared files a page imports (README 2.7: "A page imports, of the shared
// files, only lib/sha.mjs, lib/names.mjs and timing/core.mjs"); /arms/ every adapter (all U); and the two single files.
const STATIC_FIXED = new Set(['page/host.html', 'page/host.js', 'lib/names.mjs', 'lib/sha.mjs', 'timing/core.mjs',
  'kernel_host.mjs']);
const STATIC_ARMS = /^arms\/[A-Za-z0-9_-]+\.mjs$/;

const sha = (b) => createHash('sha256').update(b).digest('hex');

// The isolation headers and the cache header every response carries (README 6.1; stake G9 and G10).
function baseHeaders(res, type) {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); // PLANT-P10c
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Cache-Control', 'no-store'); // PLANT-P9
  res.setHeader('Content-Type', type);
}

// resolveRoutes(routes, {S, repo}) -> Map<key, absolute path>. A path is `$S/...` (against GW_INFER1_SCRATCH) or
// repository-relative (against the worktree root); any other form is refused (README 6.1).
export function resolveRoutes(routes, { S, repo }) {
  if (routes == null || typeof routes !== 'object' || Array.isArray(routes)) throw new Error('server: routes is not an object');
  const out = new Map();
  for (const [key, p] of Object.entries(routes)) {
    if (typeof key !== 'string' || key === '' || key.split('/').some((x) => x === '' || x === '.' || x === '..')) {
      throw new Error(`server: route key ${JSON.stringify(key)} is not a key of section 2.4`);
    }
    if (typeof p !== 'string' || p === '') throw new Error(`server: route ${key} has no path`);
    let abs;
    if (p.startsWith('$S/')) abs = join(S, p.slice(3));
    else if (!isAbsolute(p) && !p.startsWith('$')) abs = join(repo, p);
    else throw new Error(`server: route ${key}: ${p} is neither $S/... nor repository-relative`);
    const n = normalize(p.startsWith('$S/') ? p.slice(3) : p);
    if (n === '..' || n.startsWith('..' + sep)) throw new Error(`server: route ${key}: ${p} leaves its root`);
    out.set(key, abs);
  }
  return out;
}

// The store path of a PUT: relative, inside --store (README 6.1: refuses `..` and absolute paths).
function storePath(store, rel) {
  if (typeof rel !== 'string' || rel === '' || isAbsolute(rel) || rel.includes('\0')) return null;
  const parts = rel.split('/');
  if (parts.some((x) => x === '' || x === '.' || x === '..')) return null;
  const p = resolve(store, rel);
  return p.startsWith(store + sep) ? p : null;
}

// /proc/stat's cpu line and its field 8, the steal (stake section 7, "The clock"; README 6.1 GET /steal).
function stealAnswer() {
  const line = readFileSync('/proc/stat', 'utf8').split('\n').find((l) => /^cpu\s/.test(l));
  if (!line) throw new Error('server: /proc/stat has no cpu line');
  const steal = Number(line.trim().split(/\s+/)[8]);
  if (!Number.isInteger(steal)) throw new Error('server: the steal field is not an integer');
  return { steal, proc_stat_line: line };
}

// serve({root, routes, store, log, putlog, port = 0}) -> Promise<{port, close()}>. `routes` is the routes.json object.
export async function serve({ root, routes, store, log, putlog, port = 0 }) {
  for (const [k, v] of Object.entries({ root, store, log, putlog })) {
    if (typeof v !== 'string' || !isAbsolute(v)) throw new Error(`server: ${k} is not an absolute path`);
  }
  const ROOT = normalize(root).replace(/\/+$/, '');
  if (!existsSync(join(ROOT, 'page', 'host.html'))) throw new Error('server: --root holds no page/host.html');
  const paths = await import(pathToFileURL(join(ROOT, 'lib', 'paths.mjs')).href);
  const table = resolveRoutes(routes, { S: paths.S(), repo: paths.repo() });
  const STORE = normalize(store).replace(/\/+$/, '');
  mkdirSync(STORE, { recursive: true });
  mkdirSync(dirname(log), { recursive: true });
  mkdirSync(dirname(putlog), { recursive: true });

  let next = 0; // README 6.1: n counts the requests from 0 in the order they arrive, assigned at arrival
  const line = (file, obj) => appendFileSync(file, JSON.stringify(obj) + '\n');

  const server = createServer((req, res) => {
    const n = next++;
    const t_ms = performance.now();
    const url = new URL(req.url, 'http://127.0.0.1');
    const q = url.searchParams;
    const rec = { n, t_ms, method: req.method, path: url.pathname, query: url.search === '' ? null : url.search.slice(1),
      trial: q.get('t'), inst: q.get('i'), mark: null, status: null, bytes: null };
    let flushed = 0;
    let logged = false;
    // A line is written when the response ends or its connection closes: status the status sent (null when no
    // header was sent), bytes the body bytes sent (README 6.1): the chunks whose write completed without an error,
    // since a response cut by its client still reports writableFinished.
    res.on('close', () => {
      if (logged) return;
      logged = true;
      rec.status = res.headersSent ? res.statusCode : null;
      rec.bytes = flushed;
      line(log, rec);
    });

    const send = (status, type, body) => {
      const b = body == null ? Buffer.alloc(0) : Buffer.isBuffer(body) ? body : Buffer.from(body);
      baseHeaders(res, type);
      res.setHeader('Content-Length', String(b.length));
      res.statusCode = status;
      const CHUNK = 65536;
      for (let i = 0; i < b.length; i += CHUNK) {
        const c = b.subarray(i, i + CHUNK);
        res.write(c, (err) => { if (!err) flushed += c.length; });
      }
      res.end();
    };
    const sendJson = (status, obj) => send(status, 'application/json', JSON.stringify(obj));
    const fail = (status) => send(status, 'text/plain', '');

    try {
      const p = url.pathname;
      if (req.method === 'PUT' && p === '/put') {
        const dst = storePath(STORE, q.get('path'));
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          if (dst == null) { fail(400); return; }
          const body = Buffer.concat(chunks);
          const host = sha(body); // README 6.1: the server's digest of the bytes received, before it writes them
          mkdirSync(dirname(dst), { recursive: true });
          writeFileSync(dst, body);
          const pageSha = req.headers['x-page-sha256'] ?? null;
          line(putlog, { n, path: q.get('path'), bytes: body.length, page_sha256: pageSha, host_sha256: host });
          sendJson(200, { sha256: host, bytes: body.length });
        });
        return;
      }
      if (req.method !== 'GET') { fail(405); return; }
      if (p === '/mark') {
        const k = q.get('k');
        const at = q.get('at');
        if (k == null || k === '' || (at !== 'open' && at !== 'close')) { fail(400); return; }
        // README 6.1: the mark's line is written before the 204 is sent.
        rec.mark = { k, at };
        rec.status = 204;
        rec.bytes = 0;
        logged = true;
        line(log, rec);
        baseHeaders(res, 'text/plain');
        res.statusCode = 204;
        res.end();
        return;
      }
      if (p === '/steal') { sendJson(200, stealAnswer()); return; }
      if (p.startsWith('/f/')) {
        // README 6.1: a /f/ file is answered whole with 200, never 304 or 206; no ETag, no Last-Modified.
        let key;
        try { key = decodeURIComponent(p.slice(3)); } catch { fail(404); return; }
        const file = table.get(key);
        if (file == null || !existsSync(file) || !statSync(file).isFile()) { fail(404); return; }
        send(200, typeOf(file), readFileSync(file));
        return;
      }
      let rel;
      try { rel = decodeURIComponent(p.slice(1)); } catch { fail(404); return; }
      if (!(STATIC_FIXED.has(rel) || STATIC_ARMS.test(rel))) { fail(404); return; }
      const file = join(ROOT, rel);
      if (!existsSync(file) || !statSync(file).isFile()) { fail(404); return; }
      send(200, typeOf(file), readFileSync(file));
    } catch {
      if (!res.headersSent) fail(500); else res.destroy();
    }
  });
  server.keepAliveTimeout = 5000;
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', ok); });
  const close = () => new Promise((ok) => {
    server.close(() => ok());
    server.closeAllConnections();
  });
  return { port: server.address().port, close };
}

// main(opts) -> exit code (README conventions). Serves until SIGTERM or SIGINT, then closes and returns 0; 2 on an
// error of its own (a route of another form, a missing --root).
export async function main(opts) {
  let srv;
  try {
    const routes = typeof opts.routes === 'string' ? JSON.parse(readFileSync(opts.routes, 'utf8')) : opts.routes;
    srv = await serve({ root: resolve(opts.root), routes, store: resolve(opts.store), log: resolve(opts.log),
      putlog: resolve(opts.putlog), port: opts.port ?? 0 });
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    return 2;
  }
  process.stdout.write(JSON.stringify({ port: srv.port }) + '\n');
  await new Promise((ok) => {
    const stop = () => { srv.close().then(ok); };
    process.once('SIGTERM', stop);
    process.once('SIGINT', stop);
  });
  return 0;
}

export function parse(argv) {
  const o = { root: null, routes: null, store: null, log: null, putlog: null, port: 0 };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') o.root = val(i++);
    else if (a === '--routes') o.routes = val(i++);
    else if (a === '--store') o.store = val(i++);
    else if (a === '--log') o.log = val(i++);
    else if (a === '--putlog') o.putlog = val(i++);
    else if (a === '--port') o.port = Number(val(i++));
    else throw new Error(`${usage} (at ${a})`);
  }
  if ([o.root, o.routes, o.store, o.log, o.putlog].some((x) => x == null) || !Number.isInteger(o.port)) throw new Error(usage);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let opts;
  try { opts = parse(process.argv.slice(2)); } catch (e) { process.stderr.write(e.message + '\n'); process.exit(2); }
  process.exitCode = await main(opts);
}
