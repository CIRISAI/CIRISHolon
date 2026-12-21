// test/b.mjs: package B's development test (README section 12, row B; Amendment 1, item 5): page/server.mjs,
// page/driver.mjs, page/host.html and page/host.js.
//   flock $S/browser.lock nice -n 19 node engine/kernel/gw_infer1/test/b.mjs
// It launches one browser at a time and closes each before the next. Engines run only on the four pinned cores and T1
// to T4 (the guard closed, README 12); the timing harness runs only on the neutral module and on gw.wasm A against A'
// on S32. The server: headers, the 404 set, the logs, /steal, /mark, PUT. The section 9.13 call sequences of P9 and
// P9b on K-S/C with S32, through the driver, with no gate read. The driver: launch, placement, the process tree, keys,
// the cache switch, --regime. The page host: load, equality and first for K-S/C, K-J/C and R-W/C against the pin files
// under $S/dev/pins/, equal by sha256; warmup and block. Every figure printed is a DEV_SEEN line (README 11), written
// also to $S/dev/seen/b.tsv, which this test truncates at its start. Development output goes under $S/dev/b/.
// Output: one `ok ...` or `FAIL ...` line per check, then `b: <n> ok, <m> FAIL`; exit 0 only when m is 0.

import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as procfs from '../lib/procfs.mjs';
import * as plant from '../lib/plant.mjs';
import { schedule } from '../timing/core.mjs';
import * as server from '../page/server.mjs';
import * as driver from '../page/driver.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const WT = paths.repo();
const S = paths.S();
const DEV = join(S, 'dev', 'b');
const PINS = join(S, 'dev', 'pins');
const SEEN = join(S, 'dev', 'seen', 'b.tsv');
const PINNED = ['S16', 'S32', 'S64', 'S32P'];
const PIN_SEQS = ['T1', 'T2', 'T3', 'T4'];
const DATE = new Date().toISOString().slice(0, 10);

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed, and the same
// line without its first field in $S/dev/seen/b.tsv.
function seen(program, quantity, cell, value, where = 'test/b.mjs standard output') {
  const row = [DATE, 'B', program, quantity, cell, String(value), where].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

// The fetch log's lines in the order of n (README 6.1: every reader sorts by n).
const readLog = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l)) : [])
  .sort((a, b) => a.n - b.n);

// README 9.13: a trial's fetches are the GET /f/ lines between its open mark and the next mark line, its own close.
function between(lines, k) {
  const i = lines.findIndex((l) => l.mark && l.mark.k === k && l.mark.at === 'open');
  if (i < 0) return null;
  const j = lines.findIndex((l, x) => x > i && l.mark != null);
  if (j < 0 || lines[j].mark.k !== k || lines[j].mark.at !== 'close') return null;
  return lines.slice(i + 1, j).filter((l) => l.method === 'GET' && l.path.startsWith('/f/'));
}

// One raw HTTP request (node:http), for paths fetch() would normalise and for requests cut off on purpose.
function raw({ port, method = 'GET', path, headers = {}, body = null, abortAfterHeaders = false, abortBody = null }) {
  return new Promise((ok, no) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, headers, agent: false }, (res) => {
      if (abortAfterHeaders) { res.destroy(); ok({ status: res.statusCode, headers: res.headers, body: null }); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', (e) => (abortBody ? ok({ status: null }) : no(e)));
    if (abortBody) { req.write(abortBody); setTimeout(() => { req.destroy(); ok({ status: null }); }, 100); return; }
    if (body) req.write(body);
    req.end();
  });
}

const pinFile = (core, seq) => join(PINS, core, `${seq}.logits`);
const pinSha = (core, seq) => sha(readFileSync(pinFile(core, seq)));

// ----- setup -----

execFileSync('taskset', ['-p', '-c', '0,1', String(process.pid)], { stdio: 'ignore' });
rmSync(`${DEV}`, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

const DATA = '$S/dev/a1/data';
const ROUTES = {
  'gw.wasm': 'engine/kernel/gw.wasm',
  'kernel.wasm': 'engine/kernel/kernel.wasm',
  'trace_engine.wasm': '$S/target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm',
  ...Object.fromEntries(PINNED.map((c) => [`core/${c}`, `${DATA}/cores/${c}.core`])),
  ...Object.fromEntries(PIN_SEQS.map((t) => [`seq/${t}`, `${DATA}/seq/${t}.seq`])),
  'reset/T4': `${DATA}/seq/T4.reset`,
  // A guard check: a sequence key outside T1 to T4 routed to T1's bytes, so that no file of T5 is read.
  'seq/T5': `${DATA}/seq/T1.seq`,
};

// ===== 1. The server (README 6.1) =====

async function serverTests() {
  const big = join(DEV, 'big.bin');
  writeFileSync(big, Buffer.alloc(64 << 20, 7));
  const log = join(DEV, 'srv', 'a.fetch.jsonl');
  const putlog = join(DEV, 'srv', 'a.put.jsonl');
  const store = join(DEV, 'srv', 'store');
  let srv = await driver.startServer({ routes: { ...ROUTES, 'big': '$S/dev/b/big.bin' }, store, log, putlog });
  const { url, port } = srv;
  check('server prints its port and serves', Number.isInteger(port) && port > 0);
  check('routes.json written beside the fetch log', existsSync(join(DEV, 'srv', 'a.routes.json')));

  const gw = readFileSync(join(WT, 'engine/kernel/gw.wasm'));
  const isolation = (h) => h.get('cross-origin-opener-policy') === 'same-origin' && h.get('cross-origin-embedder-policy') === 'require-corp'
    && h.get('cross-origin-resource-policy') === 'same-origin' && h.get('cache-control') === 'no-store';
  let r = await fetch(`${url}/f/gw.wasm?t=T-a&i=B`);
  let b = Buffer.from(await r.arrayBuffer());
  check('GET /f/gw.wasm: 200, whole, the file\'s bytes', r.status === 200 && sha(b) === sha(gw));
  check('GET /f/gw.wasm: isolation headers and Cache-Control no-store', isolation(r.headers));
  check('GET /f/gw.wasm: application/wasm', r.headers.get('content-type') === 'application/wasm');
  check('GET /f/gw.wasm: no ETag, no Last-Modified', !r.headers.has('etag') && !r.headers.has('last-modified'));
  for (const [name, h] of [['If-None-Match', { 'If-None-Match': '*' }], ['If-Modified-Since', { 'If-Modified-Since': new Date().toUTCString() }],
    ['Range', { Range: 'bytes=0-9' }]]) {
    r = await fetch(`${url}/f/gw.wasm`, { headers: h });
    b = Buffer.from(await r.arrayBuffer());
    check(`GET /f/gw.wasm with ${name}: 200 whole, never 304 or 206`, r.status === 200 && b.length === gw.length);
  }
  for (const [p, type] of [['/page/host.html', 'text/html'], ['/page/host.js', 'text/javascript'], ['/lib/sha.mjs', 'text/javascript'],
    ['/lib/names.mjs', 'text/javascript'], ['/timing/core.mjs', 'text/javascript'], ['/kernel_host.mjs', 'text/javascript'],
    ['/arms/kernel.mjs', 'text/javascript'], ['/arms/neutral.mjs', 'text/javascript'], ['/page/host.html?x=1', 'text/html'],
    ['/f/core/S32', 'application/octet-stream']]) {
    r = await fetch(`${url}${p}`);
    await r.arrayBuffer();
    check(`GET ${p}: 200, ${type}, isolation headers`, r.status === 200 && r.headers.get('content-type') === type && isolation(r.headers));
  }
  for (const p of ['/page/server.mjs', '/page/driver.mjs', '/lib/paths.mjs', '/lib/guard.mjs', '/lib/procfs.mjs', '/timing/seal.mjs',
    '/README.md', '/arms/none.mjs', '/f/no-such-key', '/f/..%2F..%2Fetc%2Fpasswd', '/page/%2e%2e/lib/paths.mjs', '/', '/test/b.mjs']) {
    const x = await raw({ port, path: p });
    check(`GET ${p}: 404 with the isolation headers`, x.status === 404 && x.headers['cache-control'] === 'no-store'
      && x.headers['cross-origin-embedder-policy'] === 'require-corp');
  }
  r = await fetch(`${url}/steal`);
  const st = await r.json();
  check('GET /steal: an integer steal and the cpu line', r.status === 200 && Number.isInteger(st.steal) && /^cpu\s/.test(st.proc_stat_line)
    && Number(st.proc_stat_line.trim().split(/\s+/)[8]) === st.steal);
  await driver.mark(url, 'k-one', 'open');
  r = await fetch(`${url}/mark?k=k-one&at=close`);
  b = Buffer.from(await r.arrayBuffer());
  check('GET /mark: 204, no body', r.status === 204 && b.length === 0);
  for (const q of ['k=&at=open', 'k=x&at=middle', 'at=open']) {
    r = await fetch(`${url}/mark?${q}`);
    await r.arrayBuffer();
    check(`GET /mark?${q}: 400`, r.status === 400);
  }
  let threw = false;
  try { await driver.mark(url, 'k', 'middle'); } catch { threw = true; }
  check('driver.mark refuses an `at` other than open or close', threw);

  const body = Buffer.from(Array.from({ length: 3000 }, (_, i) => i % 251));
  const put = await raw({ port, method: 'PUT', path: '/put?path=dev/x/one.bin', headers: { 'X-Page-SHA256': sha(body) }, body });
  const pj = JSON.parse(put.body.toString('utf8'));
  check('PUT /put: 200 with {sha256, bytes}', put.status === 200 && pj.sha256 === sha(body) && pj.bytes === 3000);
  check('PUT /put: the file lands under --store', existsSync(join(store, 'dev/x/one.bin')) && sha(readFileSync(join(store, 'dev/x/one.bin'))) === sha(body));
  for (const p of ['../x.bin', '%2Fabs.bin', 'a//b.bin', 'a/./b.bin', '']) {
    const x = await raw({ port, method: 'PUT', path: `/put?path=${p}`, body: Buffer.from('x') });
    check(`PUT /put?path=${p}: 400`, x.status === 400);
  }
  const post = await raw({ port, method: 'POST', path: '/f/gw.wasm', body: Buffer.from('x') });
  check('POST: 405', post.status === 405);

  // A GET cut off after its headers: status 200, bytes fewer than the file's. A PUT cut off in its body: status null.
  const cut = await raw({ port, path: '/f/big', abortAfterHeaders: true });
  check('a cut GET answered 200 before the cut', cut.status === 200);
  await raw({ port, method: 'PUT', path: '/put?path=dev/cut.bin', headers: { 'Content-Length': '100000' }, abortBody: Buffer.alloc(10) });
  await sleep(300);

  // Two trials between their marks, one shared URL and then unique URLs (README 9.13).
  for (const [kind, q] of [['shared', () => ''], ['unique', (k) => `?t=${k}`]]) {
    for (const k of [`${kind}.1`, `${kind}.2`]) {
      await driver.mark(url, k, 'open');
      for (const f of ['gw.wasm', 'core/S32']) { const x = await fetch(`${url}/f/${f}${q(k)}`); await x.arrayBuffer(); }
      await driver.mark(url, k, 'close');
    }
  }
  await sleep(200);
  await srv.stop();

  const lines = readLog(log);
  const KEYS = ['n', 't_ms', 'method', 'path', 'query', 'trial', 'inst', 'mark', 'status', 'bytes'];
  check('fetch log: every line has the ten fields of README 6.1', lines.length > 0 && lines.every((l) => Object.keys(l).length === 10 && KEYS.every((k) => k in l)));
  check('fetch log: n counts 0 .. N-1 with no gap', lines.every((l, i) => l.n === i));
  check('fetch log: t_ms is a number', lines.every((l) => typeof l.t_ms === 'number'));
  const first = lines.find((l) => l.path === '/f/gw.wasm' && l.trial === 'T-a');
  check('fetch log: trial, inst and query from t= and i=', first && first.inst === 'B' && first.query === 't=T-a&i=B' && first.status === 200 && first.bytes === gw.length);
  check('fetch log: query null when there is none', lines.some((l) => l.path === '/steal' && l.query === null));
  const marks = lines.filter((l) => l.mark != null);
  check('fetch log: a mark line has {k, at}, status 204, bytes 0', marks.length === 10 && marks.every((l) => l.status === 204 && l.bytes === 0
    && typeof l.mark.k === 'string' && (l.mark.at === 'open' || l.mark.at === 'close')));
  check('fetch log: mark null on every other line', lines.filter((l) => l.path !== '/mark').every((l) => l.mark === null));
  const m400 = lines.filter((l) => l.path === '/mark' && l.status === 400);
  check('fetch log: a refused /mark has no mark field', m400.length === 3 && m400.every((l) => l.mark === null));
  const cutLine = lines.find((l) => l.path === '/f/big');
  check('fetch log: a cut GET logs status 200 and the bytes sent, fewer than the file', cutLine && cutLine.status === 200 && cutLine.bytes < (64 << 20),
    cutLine ? `bytes ${cutLine.bytes}` : 'no line');
  const cutPut = lines.find((l) => l.method === 'PUT' && l.query === 'path=dev/cut.bin');
  check('fetch log: a PUT cut before its answer logs status null', cutPut && cutPut.status === null);
  check('fetch log: 404 lines carry status 404', lines.filter((l) => l.path === '/README.md').every((l) => l.status === 404));
  check('fetch log: the PUT line carries its answer\'s bytes', lines.some((l) => l.method === 'PUT' && l.status === 200 && l.bytes > 0));
  for (const kind of ['shared', 'unique']) {
    const t1 = between(lines, `${kind}.1`);
    const t2 = between(lines, `${kind}.2`);
    const one = (t, k) => t != null && t.length === 2 && ['/f/gw.wasm', '/f/core/S32'].every((p) => t.filter((l) => l.path === p && l.status === 200).length === 1)
      && (kind === 'shared' || t.every((l) => l.trial === k));
    check(`marks: two trials' fetches (${kind} URLs) each between their own marks, in the order of n`, one(t1, `${kind}.1`) && one(t2, `${kind}.2`));
  }
  const pl = readLog(putlog);
  check('put log: one line per completed PUT, fields n, path, bytes, page_sha256, host_sha256',
    pl.length === 1 && Object.keys(pl[0]).join(',') === 'n,path,bytes,page_sha256,host_sha256');
  check('put log: page_sha256 is the header, host_sha256 the bytes received', pl[0] && pl[0].page_sha256 === sha(body) && pl[0].host_sha256 === sha(body)
    && pl[0].path === 'dev/x/one.bin' && pl[0].bytes === 3000);

  // A server appends to its logs: a second server on the same files.
  const before = readFileSync(log, 'utf8').split('\n').filter((l) => l !== '').length;
  srv = await driver.startServer({ routes: ROUTES, store, log, putlog });
  const x = await fetch(`${srv.url}/f/seq/T1`);
  await x.arrayBuffer();
  await sleep(100);
  await srv.stop();
  const after = readFileSync(log, 'utf8').split('\n').filter((l) => l !== '');
  check('a second server appends to the fetch log, its n from 0', after.length === before + 1 && JSON.parse(after[after.length - 1]).n === 0);

  // Routes of another form are refused: exit 2.
  for (const bad of [{ k: '/etc/passwd' }, { k: '$HOME/x' }, { k: '../x' }, { k: '$S/../x' }, { '../k': 'engine/kernel/gw.wasm' }]) {
    const code = await server.main({ root: PKG, routes: bad, store, log: join(DEV, 'srv', 'bad.fetch.jsonl'), putlog: join(DEV, 'srv', 'bad.put.jsonl') });
    check(`server refuses routes ${JSON.stringify(bad)} (exit 2)`, code === 2);
  }
  const cli = spawnSync(process.execPath, [join(PKG, 'page/server.mjs'), '--root', PKG], { encoding: 'utf8' });
  check('server CLI without its flags exits 2', cli.status === 2);
  rmSync(big);
}

// ===== 2. routesFor (README 6.2) =====

function routesTests() {
  const lists = {
    cores: new Map([['S32.core', 'a'.repeat(64)], ['T1.seq', 'b'.repeat(64)], ['T4.reset', 'c'.repeat(64)]]),
    build: [{ kind: 'engine', key: 'gw.wasm', file: 'engine/kernel/gw.wasm' },
      { kind: 'engine', key: 'trace_engine.wasm', file: 'target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm' },
      { kind: 'graph', key: 'graph/S32.batch', file: '$S/data/graphs/S32.batch.onnx' }],
  };
  const r = driver.routesFor(names, lists, { 'plant/abcd': '$S/data/plants/abcd.onnx' });
  check('routesFor: cores, sequences and resets from the cores list', r['core/S32'] === '$S/data/cores/S32.core'
    && r['seq/T1'] === '$S/data/seq/T1.seq' && r['reset/T4'] === '$S/data/seq/T4.reset');
  check('routesFor: build rows, repository-relative or under $S', r['gw.wasm'] === 'engine/kernel/gw.wasm'
    && r['trace_engine.wasm'] === '$S/target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm'
    && r['graph/S32.batch'] === '$S/data/graphs/S32.batch.onnx');
  check('routesFor: extra routes added as given', r['plant/abcd'] === '$S/data/plants/abcd.onnx' && Object.keys(r).length === 7);
  let threw = false;
  try { driver.routesFor(names, lists, { 'core/S32': '$S/x' }); } catch { threw = true; }
  check('routesFor: an extra key also in the lists is an error', threw);
}

// ===== 3. The browser: driver and page host =====

const coreCmd = (c, i) => ({ name: c, url: `/f/core/${c}?i=${i}`, q: names.core(c).q, atoms: names.core(c).atoms });
const seqCmds = (list, i) => list.map((t) => ({ name: t, url: `/f/seq/${t}?i=${i}`, reset: t === 'T4' ? `/f/reset/T4?i=${i}` : null }));
const ARMS3 = [
  { id: 'K-S/C', dir: 'K-S_C', adapter: '/arms/kernel.mjs', wasm: 'gw.wasm' },
  { id: 'K-J/C', dir: 'K-J_C', adapter: '/arms/kernel.mjs', wasm: 'kernel.wasm' },
  { id: 'R-W/C', dir: 'R-W_C', adapter: '/arms/rw.mjs', wasm: 'trace_engine.wasm' },
];

async function browserTests() {
  const store = join(DEV, 'page', 'store');
  const log = join(DEV, 'page', 'dev.fetch.jsonl');
  const putlog = join(DEV, 'page', 'dev.put.jsonl');
  const srv = await driver.startServer({ routes: ROUTES, store, log, putlog });
  let sess = null;
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir: join(DEV, 'profiles', 'main') });
    check('launch persistent: a page, a CDP session, the browser', sess.page != null && sess.cdp != null && typeof sess.browser.version() === 'string');
    let t = await driver.tree(sess);
    check('tree: the browser process and a renderer', t.filter((r) => r.type === 'browser').length === 1 && t.some((r) => r.type === 'renderer'),
      t.map((r) => r.type).join(','));
    check('tree: every process carries pid, start, comm, type, allowed', t.every((r) => Number.isInteger(r.pid) && Number.isInteger(r.start)
      && typeof r.comm === 'string' && typeof r.allowed === 'string'));
    check('place: every process of the browser on processors 2,3', t.every((r) => ['2,3', '2-3'].includes(r.allowed)), t.map((r) => r.allowed).join(' '));
    const self = procfs.allowed(process.pid);
    check('the driver on processors 0,1', ['0,1', '0-1'].includes(self), self);
    const ch = await driver.check(sess);
    check('check: ok with every process on 2,3', ch.ok && ch.rows.length === t.length);
    await driver.open(sess, `${srv.url}/page/host.html?s=dev&p=B`);
    const cfg = await driver.call(sess, { op: 'config' });
    check('config: crossOriginIsolated with the server\'s headers', cfg.ok && cfg.crossOriginIsolated === true && cfg.tick_ms > 0
      && typeof cfg.ua === 'string' && Number.isInteger(cfg.hardwareConcurrency));
    seen('page/host.js config', 'tick_ms', 'page', cfg.tick_ms);
    const tk = await driver.call(sess, { op: 'tick' });
    check('tick: a positive tick', tk.ok && tk.tick_ms > 0);
    t = await driver.tree(sess);
    const rend = t.filter((r) => r.type === 'renderer');
    // A renderer moved off 2,3 by hand: check reports it and places it again.
    execFileSync('taskset', ['-p', '-c', '0', String(rend[0].pid)], { stdio: 'ignore' });
    const ch2 = await driver.check(sess);
    const moved = ch2.rows.find((r) => r.pid === rend[0].pid);
    check('check: a renderer moved off 2,3 is reported and placed again', !ch2.ok && moved && moved.replaced && ['2,3', '2-3'].includes(moved.after));
    check('check: ok again after the re-placement', (await driver.check(sess)).ok);
    const rp = await driver.rendererProcessor(sess);
    check('rendererProcessor: a renderer on processor 2 or 3', rend.some((r) => r.pid === rp.pid) && (rp.processor === 2 || rp.processor === 3));
    const k = await driver.keys(sess);
    check('keys: the browser\'s [pid, start] and every renderer\'s', k.browser[0] === sess.root && k.browser[1] === procfs.startTicks(sess.root)
      && k.renderers.length === rend.length);

    await equalityTests(sess, store, log, putlog);
    await guardTests(sess, log);
    await timingTests(sess);
  } finally {
    if (sess) await driver.close(sess);
    await srv.stop();
  }
  check('close: the profile directory is deleted', !existsSync(join(DEV, 'profiles', 'main')));
  const pl = readLog(putlog);
  check('put log: page_sha256 equals host_sha256 on every PUT of the page (G6\'s row)', pl.length === 3 * 4 * 5 && pl.every((l) => l.page_sha256 === l.host_sha256),
    `${pl.length} lines`);
}

// load, equality and first for K-S/C, K-J/C and R-W/C on the four pinned cores and T1 to T4, against the pin files.
async function equalityTests(sess, store) {
  for (const a of ARMS3) {
    for (const c of PINNED) {
      const inst = `${a.dir}.${c}`;
      const ld = await driver.call(sess, { op: 'load', inst, arm: a.id, adapter: a.adapter, files: { wasm: `/f/${a.wasm}?i=${inst}` },
        core: coreCmd(c, inst), regime: 'pass', seqs: seqCmds(PIN_SEQS, inst) });
      const wantIn = [['wasm', a.wasm], ['core', `core/${c}`], ...PIN_SEQS.map((x) => ['seq', `seq/${x}`]), ['reset', 'reset/T4']];
      check(`load ${a.id} ${c}: ok, inputs digested`, ld.ok && ld.inputs.length === wantIn.length
        && wantIn.every(([role, key]) => ld.inputs.some((x) => x.role === role && x.key === key && /^[0-9a-f]{64}$/.test(x.sha256))),
        ld.error ?? '');
      check(`load ${a.id} ${c}: the wasm input is the routed file`, ld.ok && ld.inputs.find((x) => x.role === 'wasm').sha256
        === names.ENGINE_KEYS.find((e) => e.key === a.wasm).sha256);
      check(`load ${a.id} ${c}: info`, ld.ok && ld.info && ld.info.threads === 1 && Number.isInteger(ld.info.pages) && ld.info.pages > 0);
      for (const s of PIN_SEQS) {
        const put = `eq/${a.dir}/${c}/${s}`;
        const eq = await driver.call(sess, { op: 'equality', inst, seq: s, put });
        const f = join(store, `${put}.logits`);
        const want = pinSha(c, s);
        check(`equality ${a.id} ${c} ${s}: the stored file equals the pin by sha256`, eq.ok && existsSync(f) && sha(readFileSync(f)) === want
          && eq.page_sha256 === want && eq.bytes === readFileSync(pinFile(c, s)).length && eq.refused.length === 0, eq.error ?? '');
      }
      const fp = `first/${a.dir}/${c}/onebyte`;
      const fr = await driver.call(sess, { op: 'first', inst, byte: 0x41, put: fp });
      const t2 = readFileSync(join(S, 'dev', 'a1', 'data', 'seq', 'T2.seq'));
      const want = sha(readFileSync(pinFile(c, 'T2')).subarray(0, 1024));
      check(`first ${a.id} ${c} 0x41: the 1,024 bytes equal the pin's first step on T2`, t2[0] === 0x41 && fr.ok && fr.bytes === 1024
        && fr.page_sha256 === want && sha(readFileSync(join(store, `${fp}.logits`))) === want, fr.error ?? '');
      const d = await driver.call(sess, { op: 'dispose', inst });
      check(`dispose ${a.id} ${c}`, d.ok);
    }
  }
}

// The guard on every engine command: a refusal throws in Node and nothing reaches the page or the server.
async function guardTests(sess, log) {
  await sleep(200);
  const n0 = readLog(log).length;
  const refused = async (what, cmd) => {
    let msg = null;
    try { await driver.call(sess, cmd); } catch (e) { msg = e.message; }
    check(`guard refuses ${what}`, msg != null && msg.startsWith('guard: '), msg ?? 'not refused');
  };
  await refused('a tolerance arm (ORT)', { op: 'load', inst: 'X', arm: 'ORT', adapter: '/arms/ort.mjs', files: { wasm: '/f/gw.wasm' } });
  await refused('a core whose bytes are not its pinned digest', { op: 'load', inst: 'X', arm: 'K-S/C', adapter: '/arms/kernel.mjs',
    files: { wasm: '/f/gw.wasm' }, core: { ...coreCmd('S16', 'X'), name: 'S32' }, seqs: seqCmds(['T1'], 'X') });
  await refused('a sequence outside T1 to T4', { op: 'load', inst: 'X', arm: 'K-S/C', adapter: '/arms/kernel.mjs',
    files: { wasm: '/f/gw.wasm' }, core: coreCmd('S32', 'X'), seqs: [{ name: 'T5', url: '/f/seq/T5', reset: null }] });
  await refused('a cold trial of kernel.wasm', { op: 'cold', arm: 'K-J/C', adapter: '/arms/kernel.mjs', files: { wasm: '/f/kernel.wasm' },
    core: '/f/core/S32', byte: 0x41, trial: 'X' });
  // Two instances loaded (allowed), then timing of two different engines and of kernel.wasm: refused.
  const loadA = (inst, a, c) => driver.call(sess, { op: 'load', inst, arm: a.id, adapter: a.adapter, files: { wasm: `/f/${a.wasm}?i=${inst}` },
    core: coreCmd(c, inst), regime: 'pass', seqs: seqCmds(['T2'], inst) });
  const ksA = await loadA('GA', ARMS3[0], 'S32');
  const rwB = await loadA('GB', ARMS3[2], 'S32');
  const kjA = await loadA('GJ', ARMS3[1], 'S32');
  const kjB = await loadA('GJ2', ARMS3[1], 'S32');
  const ksS16 = await loadA('GA16', ARMS3[0], 'S16');
  check('guard: the instances for the refusals load', ksA.ok && rwB.ok && kjA.ok && kjB.ok && ksS16.ok);
  await sleep(200);
  const n1 = readLog(log).length;
  await refused('a block of K-S/C against R-W/C', { op: 'block', cell: 'dev', pair: 'real', block: 1, order: ['GA', 'GB', 'GB', 'GA'],
    labels: ['A', 'B', 'B', 'A'], variants: ['pass', 'pass', 'pass', 'pass'], seq: 'T2' });
  await refused('a warm-up of K-S/C with R-W/C', { op: 'warmup', cell: 'dev', insts: ['GA', 'GB'], seq: 'T2', n: 3 });
  await refused('a block of kernel.wasm A against A\'', { op: 'block', cell: 'dev', pair: 'nullA', block: 1, order: ['GJ', 'GJ2', 'GJ2', 'GJ'],
    labels: ['A', 'A2', 'A2', 'A'], variants: ['pass', 'pass', 'pass', 'pass'], seq: 'T2' });
  await refused('a block of gw.wasm on two different cores', { op: 'block', cell: 'dev', pair: 'nullA', block: 1, order: ['GA', 'GA16', 'GA16', 'GA'],
    labels: ['A', 'A2', 'A2', 'A'], variants: ['pass', 'pass', 'pass', 'pass'], seq: 'T2' });
  await sleep(200);
  const n2 = readLog(log).length;
  check('guard: a refused command sends nothing (no request reaches the server)', n2 === n1, `${n1} -> ${n2}`);
  for (const inst of ['GA', 'GB', 'GJ', 'GJ2', 'GA16']) await driver.call(sess, { op: 'dispose', inst });
  check('guard: the refused loads sent no request', n1 - n0 === 5 * 3, `${n1 - n0} requests for five loads of three files`);
}

// warmup and block on the neutral module, and on K-S/C A against A' (two instances of gw.wasm on S32, T2 and T3).
async function timingTests(sess) {
  const neu = async (inst) => driver.call(sess, { op: 'load', inst, arm: 'NEUTRAL', adapter: '/arms/neutral.mjs', files: {},
    seqs: seqCmds(['T1'], inst) });
  const nA = await neu('A');
  const nA2 = await neu('A2');
  check('load NEUTRAL A and A2', nA.ok && nA2.ok && nA.inputs[0].role === 'wasm' && nA.inputs[0].sha256 === 'ecee0f4205f57c89524d6df98382345e3ab876ea1778f70ab913a624b92e7cbe',
    nA.error ?? nA2.error ?? '');
  const w = await driver.call(sess, { op: 'warmup', cell: 'dev/NEUTRAL', insts: ['A', 'A2'], seq: 'T1', n: 3 });
  const fields = (p) => typeof p.ms === 'number' && p.ms > 0 && Number.isInteger(p.steal_before) && Number.isInteger(p.steal_after)
    && /^[0-9a-f]{64}$/.test(p.sha256) && typeof p.t_start === 'number' && p.steps === 1 && p.written === 1;
  check('warmup NEUTRAL: 3 passes of each, round robin A A2', w.ok && w.passes.length === 6
    && w.passes.map((p) => p.inst).join(',') === 'A,A2,A,A2,A,A2' && w.passes.every((p) => p.warmup === true && p.block === 0), w.error ?? '');
  check('warmup NEUTRAL: ms, steal before and after, digest, t_start on every pass', w.ok && w.passes.every(fields));
  const nb = schedule({ kind: 'cell', session: 1, seqs: ['T1', 'T2'] }).find((b) => b.pair === 'nullA');
  const bl = await driver.call(sess, { op: 'block', cell: 'dev/NEUTRAL', pair: 'nullA', block: nb.block, order: nb.order, labels: nb.labels,
    variants: nb.variants, seq: 'T1' });
  check('block NEUTRAL: four passes A A2 A2 A with the hooks\' fields', bl.ok && bl.passes.length === 4
    && bl.passes.map((p) => p.inst).join(',') === 'A,A2,A2,A' && bl.passes.every(fields), bl.error ?? '');
  const all = [...(w.passes ?? []), ...(bl.passes ?? [])];
  check('NEUTRAL: every pass writes the same result', all.length === 10 && new Set(all.map((p) => p.sha256)).size === 1);
  for (const n of ['A', 'A2']) {
    seen('page/host.js warmup+block', `pass ms median ${n} (${all.filter((p) => p.inst === n).length} passes)`, 'NEUTRAL/T1',
      median(all.filter((p) => p.inst === n).map((p) => p.ms)).toFixed(3));
  }
  for (const n of ['A', 'A2']) await driver.call(sess, { op: 'dispose', inst: n });

  // gw.wasm A against A' on S32: the null blocks NA of a development schedule (T2 and T3 in T2's and T5's places).
  const ks = ARMS3[0];
  for (const inst of ['A', 'A2']) {
    const r = await driver.call(sess, { op: 'load', inst, arm: ks.id, adapter: ks.adapter, files: { wasm: `/f/gw.wasm?i=${inst}` },
      core: coreCmd('S32', inst), regime: 'pass', seqs: seqCmds(['T2', 'T3'], inst) });
    check(`load K-S/C ${inst} on S32`, r.ok, r.error ?? '');
  }
  const pins = { T2: pinSha('S32', 'T2'), T3: pinSha('S32', 'T3') };
  const sched = schedule({ kind: 'cell', session: 1, seqs: ['T2', 'T3'] }).filter((b) => b.pair === 'nullA');
  const kw = await driver.call(sess, { op: 'warmup', cell: 'dev/K-S_C/S32', insts: ['A', 'A2'], seq: sched[0].seq, n: 3 });
  check('warmup K-S/C A, A2: 6 passes, each the pin\'s logits by sha256', kw.ok && kw.passes.length === 6
    && kw.passes.every((p) => p.steps === 256 && p.written === 256 && p.sha256 === pins[sched[0].seq]), kw.error ?? '');
  const passes = [];
  const ratios = [];
  let checks = true;
  let procs = true;
  for (const b of sched) {
    const rp = await driver.rendererProcessor(sess);
    procs = procs && (rp.processor === 2 || rp.processor === 3);
    checks = checks && (await driver.check(sess)).ok;
    const r = await driver.call(sess, { op: 'block', cell: 'dev/K-S_C/S32', pair: b.pair, block: b.block, round: b.round, order: b.order,
      labels: b.labels, variants: b.variants, seq: b.seq });
    if (!r.ok) { check(`block ${b.block} K-S/C`, false, r.error); continue; }
    passes.push(...r.passes);
    const a = r.passes.filter((p) => p.inst === 'A').map((p) => p.ms);
    const a2 = r.passes.filter((p) => p.inst === 'A2').map((p) => p.ms);
    ratios.push((a2[0] + a2[1]) / (a[0] + a[1]));
  }
  check('block K-S/C: six NA blocks of four passes A A2 A2 A', passes.length === 24 && sched.length === 6);
  check('block K-S/C: every pass the pin\'s logits by sha256 (T2 and T3)', passes.every((p) => p.sha256 === pins[p.seq] && p.written === 256));
  check('block K-S/C: steal before and after on every pass', passes.every((p) => Number.isInteger(p.steal_before) && Number.isInteger(p.steal_after)));
  check('before each block: the renderer on 2 or 3 and check ok', procs && checks);
  for (const n of ['A', 'A2']) {
    seen('page/host.js block', `pass ms median ${n} (${passes.filter((p) => p.inst === n).length} passes)`, 'K-S/C/S32 nullA T2,T3',
      median(passes.filter((p) => p.inst === n).map((p) => p.ms)).toFixed(3));
  }
  seen('page/host.js block', 'median over blocks of (A2 sum / A sum)', 'K-S/C/S32 nullA T2,T3', median(ratios).toFixed(4));
  for (const n of ['A', 'A2']) await driver.call(sess, { op: 'dispose', inst: n });
}

// ===== 4. The cache switch, against a plant copy of the server that sends max-age (lib/plant.mjs, P9's edit) =====

async function cacheTests() {
  const dir = await plant.copy({ plant: 'P9-replacement', files: ['page/server.mjs'], root: DEV,
    edits: [{ file: 'page/server.mjs', find: "res.setHeader('Cache-Control', 'no-store'); // PLANT-P9",
      replace: "res.setHeader('Cache-Control', 'max-age=3600'); // PLANT-P9" }] });
  for (const disabled of [true, false]) {
    const tag = disabled ? 'on' : 'off';
    const log = join(DEV, 'cache', `${tag}.fetch.jsonl`);
    const srv = await driver.startServer({ routes: { 'seq/T1': ROUTES['seq/T1'] }, store: join(DEV, 'cache', 'store'), log,
      putlog: join(DEV, 'cache', `${tag}.put.jsonl`), serverFile: join(dir, 'page', 'server.mjs') });
    let sess = null;
    try {
      sess = await driver.launch({ mode: 'persistent', profileDir: join(DEV, 'profiles', `cache-${tag}`), cacheDisabled: disabled });
      check(`cache switch ${tag}: a CDP session ${disabled ? 'made' : 'not made'}`, disabled ? sess.cdp != null : sess.cdp === null);
      await driver.open(sess, `${srv.url}/page/host.html?s=dev&p=B`);
      for (const inst of ['N1', 'N2']) {
        const r = await driver.call(sess, { op: 'load', inst, arm: 'NEUTRAL', adapter: '/arms/neutral.mjs', files: {},
          seqs: [{ name: 'T1', url: '/f/seq/T1', reset: null }] });
        if (!r.ok) check(`cache switch ${tag}: load ${inst}`, false, r.error);
      }
    } finally {
      if (sess) await driver.close(sess);
      await srv.stop();
    }
    const n = readLog(log).filter((l) => l.path === '/f/seq/T1').length;
    const head = readLog(log).find((l) => l.path === '/f/seq/T1');
    check(`cache switch ${tag}: two loads of one max-age URL make ${disabled ? 2 : 1} request${disabled ? 's' : ''}`, n === (disabled ? 2 : 1) && head.status === 200,
      `${n} requests`);
  }
}

// ===== 5. Section 9.13's call sequences: P9 (one context, two pages) and P9b (two contexts), K-S/C on S32 =====

async function coldTests() {
  const want = sha(readFileSync(pinFile('S32', 'T2')).subarray(0, 1024));
  const coldCmd = (trial, q) => ({ op: 'cold', arm: 'K-S/C', adapter: '/arms/kernel.mjs', files: { wasm: `/f/gw.wasm?t=${q}` },
    core: `/f/core/S32?t=${q}`, byte: 0x41, trial });
  for (const run of ['P9', 'P9b']) {
    const base = join(DEV, 'cold', run);
    const log = join(base, 'fetch.jsonl');
    const store = join(base, 'store');
    const srv = await driver.startServer({ routes: ROUTES, store, log, putlog: join(base, 'put.jsonl') });
    let sess = null;
    const trials = [];
    try {
      sess = run === 'P9'
        ? await driver.launch({ mode: 'persistent', profileDir: join(DEV, 'profiles', 'p9'), cacheDisabled: false })
        : await driver.launch({ mode: 'contexts' });
      check(`${run}: launch ${run === 'P9' ? 'persistent, cacheDisabled false (no CDP session)' : 'contexts'}`,
        run === 'P9' ? sess.cdp === null && sess.page != null : sess.context === null && sess.page === null && sess.cdp === null && sess.profileDir === null);
      for (const i of [1, 2]) {
        const k = run === 'P9' ? `P9-worded-K-S_C.${i}` : `P9b-K-S_C.${i}`;
        const q = run === 'P9' ? 'P9-worded-K-S_C' : k;
        await driver.mark(srv.url, k, 'open');
        const tab = run === 'P9' ? await driver.newPage(sess, { cacheDisabled: false }) : await driver.newTrialContext(sess);
        await driver.open(tab, `${srv.url}/page/host.html?s=dev&p=H&t=${q}`);
        const ad = await tab.page.evaluate(() => window.GW.adapters);
        const res = await driver.call(tab, coldCmd(k, q));
        const keys = await driver.keys(sess);
        if (run === 'P9') await driver.closePage(tab); else await driver.closeContext(tab);
        await driver.mark(srv.url, k, 'close');
        trials.push({ k, res, keys, ad, tab });
      }
    } finally {
      if (sess) await driver.close(sess);
      await srv.stop();
    }
    const lines = readLog(log);
    for (const t of trials) {
      check(`${run} ${t.k}: the cold page imports the bit-class adapters before the command`,
        t.ad.length === 5 && t.ad[0].ok && t.ad[1].ok && t.ad[2].ok, JSON.stringify(t.ad.map((a) => [a.url, a.ok])));
      check(`${run} ${t.k}: cold returns, its logits the pin's first step of S32 on T2`, t.res.ok && t.res.steps === 1 && t.res.sha256 === want
        && typeof t.res.ms === 'number' && t.res.inputs.length === 2, t.res.error ?? '');
      check(`${run} ${t.k}: the stored cold/<trial>.logits equals the result's digest`, sha(readFileSync(join(store, 'cold', `${t.k}.logits`))) === want);
      const f = between(lines, t.k);
      check(`${run} ${t.k}: gw.wasm and core/S32 fetched once each, status 200, between its own marks`, f != null
        && ['/f/gw.wasm', '/f/core/S32'].every((p) => f.filter((l) => l.path === p && l.status === 200).length === 1)
        && (run === 'P9' || f.every((l) => l.trial === t.k)));
      check(`${run} ${t.k}: keys read while the page was open (browser and a renderer)`, t.keys.browser.length === 2 && t.keys.renderers.length >= 1);
    }
    check(`${run}: the browser key is the same on both trials`, trials.length === 2
      && trials[0].keys.browser.join(',') === trials[1].keys.browser.join(','));
    check(`${run}: the trials' pages were open between their own marks only`, trials.length === 2 && trials.every((t) => t.tab.page.isClosed()));
  }
  check('P9: the profile directory is deleted after close', !existsSync(join(DEV, 'profiles', 'p9')));
}

// ===== 6. The page host refuses when not cross-origin isolated (README 6.3), through a P10c copy of the server =====

async function isolationTests() {
  const dir = await plant.copy({ plant: 'P10c', files: ['page/server.mjs'], root: DEV,
    edits: [{ file: 'page/server.mjs', find: "res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); // PLANT-P10c",
      replace: '// PLANT-P10c' }] });
  const log = join(DEV, 'p10c', 'fetch.jsonl');
  const srv = await driver.startServer({ routes: {}, store: join(DEV, 'p10c', 'store'), log, putlog: join(DEV, 'p10c', 'put.jsonl'),
    serverFile: join(dir, 'page', 'server.mjs') });
  let sess = null;
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir: join(DEV, 'profiles', 'p10c') });
    await driver.open(sess, `${srv.url}/page/host.html?s=dev&p=GC&probe=regime`);
    const cfg = await driver.call(sess, { op: 'config' });
    check('P10c probe: config measures with crossOriginIsolated false', cfg.ok && cfg.crossOriginIsolated === false && cfg.tick_ms > 0);
    seen('page/host.js config (P10c probe)', 'tick_ms', 'page without COEP', cfg.tick_ms);
    const ld = await driver.call(sess, { op: 'load', inst: 'N', arm: 'NEUTRAL', adapter: '/arms/neutral.mjs', files: {}, seqs: [] });
    check('P10c probe: the probe page only measures (load refused)', ld.ok === false);
    await driver.open(sess, `${srv.url}/page/host.html?s=dev&p=GC`);
    const c2 = await driver.call(sess, { op: 'config' });
    check('without isolation and without the probe every op is refused', c2.ok === false && /cross-origin isolated/.test(c2.error));
  } finally {
    if (sess) await driver.close(sess);
    await srv.stop();
  }
}

// ===== 7. --regime (README 6.2) =====

function regimeTests() {
  const out = join(DEV, 'regime.json');
  const work = join(DEV, 'regime.work');
  const r = spawnSync(process.execPath, [join(PKG, 'page/driver.mjs'), '--regime', '--out', out, '--work', work], { encoding: 'utf8' });
  check('driver --regime exits 0', r.status === 0, r.stderr);
  if (r.status !== 0) return;
  const g = JSON.parse(readFileSync(out, 'utf8'));
  check('regime.json: node and chromium versions', g.node === process.version && /^\d+\.\d+\.\d+\.\d+$/.test(g.chromium), `${g.node} ${g.chromium}`);
  check('regime.json: crossOriginIsolated and the tick through config', g.crossOriginIsolated === true && g.tick_ms > 0);
  check('regime.json: rustc, CPU model, processors, steal, pid_max', /^rustc 1\.95\.0 /.test(g.rustc) && typeof g.cpu_model === 'string'
    && Number.isInteger(g.processors) && g.processors > 0 && Number.isInteger(g.steal) && Number.isInteger(g.pid_max));
  check('--regime removes its work directory', !existsSync(work));
  seen('page/driver.mjs --regime', 'chromium', 'regime.json', g.chromium);
  seen('page/driver.mjs --regime', 'tick_ms', 'regime.json', g.tick_ms);
  const bad = spawnSync(process.execPath, [join(PKG, 'page/driver.mjs'), '--out', out], { encoding: 'utf8' });
  check('driver CLI without --regime exits 2', bad.status === 2);
}

// ----- run -----

const leftover = () => procfs.descendants(process.pid).filter((d) => !/^taskset|^ps\b/.test(d.comm));
try {
  await serverTests();
  routesTests();
  await browserTests();
  await cacheTests();
  await coldTests();
  await isolationTests();
  regimeTests();
} catch (e) {
  check('the test ran to its end', false, e.stack);
}
await sleep(300);
const left = leftover();
check('no process of this test is left running', left.length === 0, left.map((d) => `${d.pid} ${d.comm}`).join('; '));
console.log(`b: ${nOk} ok, ${nFail} FAIL`);
process.exit(nFail === 0 ? 0 : 1);
