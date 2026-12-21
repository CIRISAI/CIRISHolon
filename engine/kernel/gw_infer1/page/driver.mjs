// page/driver.mjs: the page driver (README 6.2; stake section 7, "Placement and load"; stake section 8, G6 and G9).
// Node only, run under `taskset -c 0,1 nice -n 19`: the driver and the servers it starts stay on processors 0 and 1, the
// browser goes to 2 and 3. Playwright is the machine's own install, loaded by createRequire with NODE_PATH holding the
// global modules directory (README 6.2); the browser is the one Playwright finds, launched with Playwright's defaults.
//
//   taskset -c 0,1 nice -n 19 node page/driver.mjs --regime --out $R/regime.json
//
// Every command that runs an engine (load, equality, run, first, warmup, block, cold) passes lib/guard.mjs before it is
// sent to the page: the driver digests the files behind the command's /f/ URLs itself, from the routes of the server
// that serves them (README 12: the guard is called before any core, graph or dense file is opened).

import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertAllowed } from '../lib/guard.mjs';
import * as paths from '../lib/paths.mjs';
import * as procfs from '../lib/procfs.mjs';
import { SHA256 as NEUTRAL_SHA256 } from '../arms/neutral.mjs';

const INSTRUMENT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const usage = 'usage: node page/driver.mjs --regime --out <regime.json> [--work <dir>]';
const sha = (b) => createHash('sha256').update(b).digest('hex');

let chromiumCache = null;
function chromium() {
  if (chromiumCache == null) chromiumCache = createRequire(import.meta.url)('playwright').chromium;
  return chromiumCache;
}

// ----- the server (README 6.1) -----

// The routes of every server this process started, by origin, so that `call` can digest the file behind a /f/ URL.
const servers = new Map();

// The routes file beside the fetch log: `<log less .fetch.jsonl>.routes.json` (README 6.1 names no place for it).
function routesFile(log) {
  return log.endsWith('.fetch.jsonl') ? `${log.slice(0, -'.fetch.jsonl'.length)}.routes.json` : `${log}.routes.json`;
}

// resolveRoute(path) -> absolute path of a routes.json value (`$S/...` or repository-relative, README 6.1).
function resolveRoute(p) {
  if (typeof p !== 'string' || p === '') throw new Error('driver: a route has no path');
  if (p.startsWith('$S/')) return join(paths.S(), p.slice(3));
  if (isAbsolute(p) || p.startsWith('$')) throw new Error(`driver: route ${p} is neither $S/... nor repository-relative`);
  return join(paths.repo(), p);
}

// startServer({routes, store, log, putlog, serverFile, root, port}) -> {url, port, stop()} (README 6.2). `serverFile` is
// relative to engine/kernel/gw_infer1/ or absolute (a plant copy, lib/plant.mjs); `root` is the instrument directory
// the server serves from, the committed one unless given.
export async function startServer({ routes, store, log, putlog, serverFile = 'page/server.mjs', root = INSTRUMENT, port = 0 }) {
  for (const [k, v] of Object.entries({ store, log, putlog })) {
    if (typeof v !== 'string' || !isAbsolute(v)) throw new Error(`driver: startServer ${k} is not an absolute path`);
  }
  const table = new Map(Object.entries(routes ?? {}).map(([k, p]) => [k, resolveRoute(p)]));
  const file = isAbsolute(serverFile) ? serverFile : join(INSTRUMENT, serverFile);
  const rfile = routesFile(log);
  mkdirSync(dirname(rfile), { recursive: true });
  writeFileSync(rfile, JSON.stringify(routes ?? {}, null, 1) + '\n');
  // stake section 7, "Placement and load": the server on processors 0 and 1.
  const child = spawn('taskset', ['-c', '0,1', process.execPath, file, '--root', root, '--routes', rfile, '--store', store,
    '--log', log, '--putlog', putlog, '--port', String(port)], { cwd: paths.repo(), stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '';
  child.stderr.on('data', (c) => { err += c; });
  const exited = new Promise((ok) => child.once('exit', (code, sig) => ok({ code, sig })));
  const first = await new Promise((ok, no) => {
    let buf = '';
    const onData = (c) => {
      buf += c;
      const i = buf.indexOf('\n');
      if (i >= 0) { child.stdout.off('data', onData); ok(buf.slice(0, i)); }
    };
    child.stdout.on('data', onData);
    exited.then(({ code }) => no(new Error(`driver: the server exited (${code}) before its port: ${err.trim()}`)));
  });
  const got = JSON.parse(first);
  if (!Number.isInteger(got.port)) throw new Error('driver: the server printed no port');
  const url = `http://127.0.0.1:${got.port}`;
  servers.set(url, table);
  const stop = async () => {
    if (child.exitCode == null && child.signalCode == null) child.kill('SIGTERM');
    await exited;
    servers.delete(url);
  };
  return { url, port: got.port, stop, pid: child.pid };
}

// ----- the browser (README 6.2) -----

const browserType = (cmdline) => {
  const m = / --type=([^ ]+)/.exec(cmdline);
  if (!m) return 'browser';
  return { 'renderer': 'renderer', 'gpu-process': 'gpu', 'utility': 'utility', 'zygote': 'zygote' }[m[1]] ?? 'other';
};
// The direct children of the driver's process (field 4 of /proc/<pid>/stat, the parent): the browser root is one.
function directChildren() {
  const out = new Set();
  for (const d of procfs.descendants(process.pid)) {
    try {
      const f = readFileSync(`/proc/${d.pid}/stat`, 'utf8');
      if (Number(f.slice(f.lastIndexOf(')') + 2).split(' ')[1]) === process.pid) out.add(d.pid);
    } catch { /* ended while read */ }
  }
  return out;
}

async function cacheSwitch(page, cacheDisabled) {
  // README 6.2: with cacheDisabled true, Network.enable then Network.setCacheDisabled before the page's first
  // navigation; with false no CDP call touches the page.
  if (!cacheDisabled) return null;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  return cdp;
}

// launch({mode, profileDir, cacheDisabled, cpus}) -> sess (README 6.2). `place` runs once here, after the launch.
export async function launch({ mode = 'persistent', profileDir = null, cacheDisabled = true, cpus = '2,3' } = {}) {
  if (mode !== 'persistent' && mode !== 'contexts') throw new Error(`driver: launch mode ${mode}`);
  const before = directChildren();
  let browser; let context = null; let page = null; let cdp = null;
  if (mode === 'persistent') {
    if (typeof profileDir !== 'string' || !isAbsolute(profileDir)) throw new Error('driver: a persistent launch needs an absolute profileDir');
    if (existsSync(profileDir) && readdirSync(profileDir).length > 0) throw new Error(`driver: profileDir ${profileDir} is not empty`);
    mkdirSync(profileDir, { recursive: true });
    context = await chromium().launchPersistentContext(profileDir, { headless: true });
    browser = context.browser();
    page = context.pages()[0] ?? await context.newPage();
    cdp = await cacheSwitch(page, cacheDisabled);
  } else {
    if (profileDir != null) throw new Error('driver: a contexts launch takes no profileDir');
    browser = await chromium().launch();
  }
  const fresh = [...directChildren()].filter((p) => !before.has(p));
  const rows = fresh.map((pid) => procfs.descendants(process.pid).find((d) => d.pid === pid)).filter((d) => d && browserType(d.cmdline) === 'browser');
  if (rows.length !== 1) throw new Error(`driver: ${rows.length} new browser processes after the launch, not 1`);
  const root = rows[0].pid;
  const sess = { mode, browser, context, page, cdp, profileDir: mode === 'persistent' ? profileDir : null,
    root, exe: rows[0].cmdline.split(' ')[0], cpus };
  const placed = await place(sess, cpus);
  if (!placed.ok) throw new Error('driver: the browser could not be placed on ' + cpus);
  return sess;
}

// newPage(sess, {cacheDisabled}) -> tab (README 6.2; mode 'persistent' only, plant P9).
export async function newPage(sess, { cacheDisabled = true } = {}) {
  if (sess.mode !== 'persistent') throw new Error('driver: newPage is for a persistent launch');
  const page = await sess.context.newPage();
  const cdp = await cacheSwitch(page, cacheDisabled);
  return { page, cdp };
}

export async function closePage(tab) {
  await tab.page.close();
}

// newTrialContext(sess, {cacheDisabled}) -> tab (README 6.2; mode 'contexts' only, plant P9b).
export async function newTrialContext(sess, { cacheDisabled = true } = {}) {
  if (sess.mode !== 'contexts') throw new Error('driver: newTrialContext is for a contexts launch');
  const context = await sess.browser.newContext();
  const page = await context.newPage();
  const cdp = await cacheSwitch(page, cacheDisabled);
  return { context, page, cdp };
}

export async function closeContext(tab) {
  await tab.context.close();
}

// What the driver knows of each page: its origin, session and the instances it loaded, for the guard.
const pages = new WeakMap();

// open(target, url): page.goto(url), then waits until window.GW is there (README 6.2, 6.3).
export async function open(target, url) {
  const page = target.page;
  if (page == null) throw new Error('driver: open needs a target with a page');
  const u = new URL(url);
  const s = u.searchParams.get('s');
  pages.set(page, { origin: u.origin, session: /^[1-9][0-9]*$/.test(s ?? '') ? Number(s) : null, insts: new Map() });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.GW != null && window.GW.ready === true, null, { timeout: 120000 });
}

// tree(sess) -> rows: every descendant of the driver's process whose command is the browser's (README 6.2).
export async function tree(sess) {
  const rows = [];
  for (const d of procfs.descendants(process.pid)) {
    if (d.cmdline.split(' ')[0] !== sess.exe) continue;
    try {
      rows.push({ pid: d.pid, start: procfs.startTicks(d.pid), comm: d.comm, type: browserType(d.cmdline), allowed: procfs.allowed(d.pid) });
    } catch { /* the process ended while read */ }
  }
  return rows;
}

// A processor list ("2,3", "2-3") as a sorted set.
function cpuSet(list) {
  const out = new Set();
  for (const part of String(list).split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) throw new Error(`driver: processor list ${list}`);
    for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) out.add(i);
  }
  return [...out].sort((a, b) => a - b).join(',');
}

function taskset(pid, cpus) {
  try {
    execFileSync('taskset', ['-a', '-p', '-c', cpus, String(pid)], { stdio: ['ignore', 'ignore', 'pipe'] });
    return true;
  } catch { return false; }
}

// place(sess, cpus) -> {ok, rows}: taskset -a -p -c <cpus> <pid> for every pid of the tree (README 6.2).
export async function place(sess, cpus = '2,3') {
  const want = cpuSet(cpus);
  const rows = [];
  for (const r of await tree(sess)) {
    const done = taskset(r.pid, cpus);
    let now = null;
    try { now = procfs.allowed(r.pid); } catch { /* ended */ }
    rows.push({ pid: r.pid, start: r.start, type: r.type, allowed: now, ok: now == null || (done && cpuSet(now) === want) });
  }
  return { ok: rows.length > 0 && rows.every((r) => r.ok), rows };
}

// check(sess, cpus) -> {ok, rows}: every pid's Cpus_allowed_list read; a process off `cpus` is placed again and
// reported (README 6.2; ok is false when one was off).
export async function check(sess, cpus = '2,3') {
  const want = cpuSet(cpus);
  const rows = [];
  for (const r of await tree(sess)) {
    const on = cpuSet(r.allowed) === want;
    const row = { pid: r.pid, start: r.start, type: r.type, allowed: r.allowed, ok: on, replaced: false };
    if (!on) {
      row.replaced = taskset(r.pid, cpus);
      try { row.after = procfs.allowed(r.pid); } catch { row.after = null; }
    }
    rows.push(row);
  }
  return { ok: rows.length > 0 && rows.every((r) => r.ok), rows };
}

// CPU ticks of a process (fields 14 and 15 of /proc/<pid>/stat).
function ticks(pid) {
  const f = readFileSync(`/proc/${pid}/stat`, 'utf8');
  const rest = f.slice(f.lastIndexOf(')') + 2).split(' ');
  return Number(rest[11]) + Number(rest[12]);
}

// rendererProcessor(sess) -> {pid, start, processor}: field 39 of the renderer's stat. With several renderers, the one
// with the most CPU time, the renderer that runs the page's work (README 6.2 names one renderer).
export async function rendererProcessor(sess) {
  let best = null;
  for (const r of (await tree(sess)).filter((x) => x.type === 'renderer')) {
    try {
      const t = ticks(r.pid);
      if (best == null || t > best.t) best = { pid: r.pid, start: r.start, t };
    } catch { /* ended */ }
  }
  if (best == null) throw new Error('driver: the browser has no renderer');
  return { pid: best.pid, start: best.start, processor: procfs.processor(best.pid) };
}

// keys(sess) -> {browser: [pid, start], renderers: [[pid, start], ...]}: the whole tree at the call (README 6.2).
export async function keys(sess) {
  const t = await tree(sess);
  const b = t.find((r) => r.pid === sess.root);
  if (!b) throw new Error('driver: the browser process is gone');
  return { browser: [b.pid, b.start], renderers: t.filter((r) => r.type === 'renderer').map((r) => [r.pid, r.start]) };
}

// close(sess): closes the context and the browser, waits until the browser's processes have exited, and deletes
// profileDir where there is one (README 6.2; the "${dir:?}" rule: never an empty or relative path, only under $S).
export async function close(sess) {
  if (sess.context != null) await sess.context.close();
  if (sess.browser != null && sess.browser.isConnected()) await sess.browser.close();
  for (let i = 0; i < 200 && (await tree(sess)).length > 0; i++) await new Promise((ok) => setTimeout(ok, 50));
  const left = await tree(sess);
  if (left.length > 0) throw new Error(`driver: ${left.length} browser processes left after close`);
  if (sess.profileDir != null) {
    const dir = normalize(sess.profileDir);
    if (dir === '' || !isAbsolute(dir) || !dir.startsWith(paths.S() + sep)) throw new Error(`driver: profileDir ${dir} is not under $S`);
    rmSync(dir, { recursive: true, force: true });
  }
}

// mark(url, k, at): Node's own GET <url>/mark?k=<k>&at=open|close; throws unless the answer is 204 (README 6.1, 6.2).
export async function mark(url, k, at) {
  if (at !== 'open' && at !== 'close') throw new Error(`driver: mark at ${at}`);
  const r = await fetch(`${url}/mark?k=${encodeURIComponent(k)}&at=${at}`);
  await r.arrayBuffer();
  if (r.status !== 204) throw new Error(`driver: mark ${k} ${at} answered ${r.status}`);
}

// ----- the guard on every engine command (README 12) -----

// The file behind a URL of the page's server: only a /f/<key> URL of a server this process started.
function routed(state, url) {
  if (typeof url !== 'string' || url === '') throw new Error('driver: a command URL is missing');
  const u = new URL(url, state.origin);
  const table = servers.get(u.origin);
  if (u.origin !== state.origin || table == null) throw new Error(`driver: ${url} is not a URL of this page's server`);
  if (!u.pathname.startsWith('/f/')) throw new Error(`driver: ${url} is not a /f/ URL`);
  const key = decodeURIComponent(u.pathname.slice(3));
  const file = table.get(key);
  if (file == null || !existsSync(file)) throw new Error(`driver: the server has no file for key ${key}`);
  return { key, file, sha256: sha(readFileSync(file)) };
}

// The reset of a sequence entry: an integer, null, or a /f/reset/<T> URL whose file holds the ASCII decimal step.
function resetOf(state, s) {
  if (s.reset == null) return null;
  if (Number.isInteger(s.reset)) return s.reset;
  const r = routed(state, s.reset);
  const m = /^(\d+)\n$/.exec(readFileSync(r.file, 'utf8'));
  if (!m) throw new Error(`driver: reset file ${r.key} is not a decimal step and LF`);
  return Number(m[1]);
}

// What a load or cold command reads: the guard's engines, modules, cores and seqs (README 12 spec keys).
function specOfLoad(state, cmd) {
  const arm = cmd.arm;
  if (typeof arm !== 'string') throw new Error('driver: the command names no arm');
  const modules = [];
  const files = cmd.files ?? {};
  for (const role of ['wasm', 'glue', 'mjs']) {
    if (files[role] != null) { const r = routed(state, files[role]); modules.push({ key: r.key, sha256: r.sha256 }); }
  }
  for (const role of ['graph', 'dense']) {
    if (cmd[role] != null) { const r = routed(state, cmd[role]); modules.push({ key: r.key, sha256: r.sha256 }); }
  }
  if (arm === 'NEUTRAL' && modules.length === 0) modules.push({ key: 'neutral', sha256: NEUTRAL_SHA256 });
  const cores = [];
  if (typeof cmd.core === 'string') {
    // A cold command names its core by URL alone (README 6.4); its name is the key's core/<NAME>.
    const r = routed(state, cmd.core);
    if (!r.key.startsWith('core/')) throw new Error(`driver: ${cmd.core} is not a core/<NAME> URL`);
    cores.push({ name: r.key.slice(5), sha256: r.sha256, file: r.file });
  } else if (cmd.core != null) {
    if (cmd.core.url != null) {
      const r = routed(state, cmd.core.url);
      cores.push({ name: cmd.core.name, sha256: r.sha256, file: r.file });
    } else if (cmd.core.sha256 != null) {
      cores.push({ name: cmd.core.name, sha256: cmd.core.sha256 });
    }
  }
  const seqs = [];
  for (const s of cmd.seqs ?? []) {
    const r = routed(state, s.url);
    seqs.push({ name: s.name, sha256: r.sha256, reset: resetOf(state, s) });
  }
  return { engines: [arm], modules, cores, seqs };
}

const withSession = (state, spec) => (state.session != null ? { ...spec, session: state.session } : spec);

function instSpec(state, name) {
  const s = state.insts.get(name);
  if (s == null) throw new Error(`driver: no instance ${name} loaded on this page`);
  return s;
}

function seqSpec(rec, name) {
  const s = rec.seqs.find((x) => x.name === name);
  if (s == null) throw new Error(`driver: sequence ${name} was not loaded with the instance`);
  return s;
}

// The guard for a timed command: every instance against the first, A against A' (README 12, Closed, timing).
function guardTimed(state, list, seqName) {
  const recs = list.map((n) => instSpec(state, n));
  const t = (r) => ({ id: r.engines[0], module_sha256: r.modules[0]?.sha256 ?? '', core_sha256: r.cores[0]?.sha256 ?? null });
  for (const r of recs) {
    if (r.modules.length !== 1) throw new Error('driver: a timed instance is loaded from more than one module');
    const two = [recs[0], r];
    const spec = { engines: [...new Set(two.flatMap((x) => x.engines))],
      modules: [...new Map(two.flatMap((x) => x.modules).map((m) => [`${m.key} ${m.sha256}`, m])).values()],
      cores: [...new Map(two.flatMap((x) => x.cores).map((c) => [`${c.name} ${c.sha256}`, c])).values()],
      seqs: [seqSpec(recs[0], seqName), seqSpec(r, seqName)].filter((s, i, a) => a.findIndex((x) => x.name === s.name) === i),
      timing: { a: t(recs[0]), b: t(r) } };
    assertAllowed(withSession(state, spec));
  }
}

function guard(state, cmd) {
  switch (cmd.op) {
    case 'load': {
      const spec = specOfLoad(state, cmd);
      assertAllowed(withSession(state, spec));
      return spec;
    }
    case 'equality':
    case 'run': {
      const r = instSpec(state, cmd.inst);
      assertAllowed(withSession(state, { engines: r.engines, modules: r.modules, cores: r.cores, seqs: [seqSpec(r, cmd.seq)] }));
      return null;
    }
    case 'first': {
      const r = instSpec(state, cmd.inst);
      assertAllowed(withSession(state, { engines: r.engines, modules: r.modules, cores: r.cores }));
      return null;
    }
    case 'warmup':
      guardTimed(state, cmd.insts ?? [], cmd.seq);
      return null;
    case 'block':
      guardTimed(state, [...new Set(cmd.order ?? [])], cmd.seq);
      return null;
    case 'cold':
      assertAllowed(withSession(state, { ...specOfLoad(state, cmd), cold: true }));
      return null;
    default:
      return null;
  }
}

// call(target, cmd) -> result: the guard first, then page.evaluate((c) => window.GW.run(c), cmd) (README 6.2, 6.4).
// A refusal throws Error('guard: ...') and nothing is sent to the page.
export async function call(target, cmd) {
  const page = target.page;
  const state = pages.get(page);
  if (state == null) throw new Error('driver: call before open');
  if (cmd == null || typeof cmd.op !== 'string') throw new Error('driver: a command without op');
  const loaded = guard(state, cmd);
  const result = await page.evaluate((c) => window.GW.run(c), cmd);
  if (cmd.op === 'load' && result && result.ok === true) state.insts.set(cmd.inst, loaded);
  if (cmd.op === 'dispose' && result && result.ok === true) state.insts.delete(cmd.inst);
  return result;
}

// ----- routes.json (README 6.2) -----

// routesFor(names, lists, extra) -> routes.json object. lists.cores maps file names (S32.core, T1.seq, T4.reset) to
// digests; lists.build rows carry {kind, key, file}. A build row's file is kept when it is written `$S/...`, else it is
// relative to $S for a key whose section 2.4 file is in the scratch and to the repository otherwise (README 3.8:
// "file relative to $S or the repository").
export function routesFor(nm, lists, extra = {}) {
  const rows = new Map(nm.ENGINE_KEYS.map((r) => [r.key, r]));
  const out = {};
  const add = (key, file) => {
    if (key in out) throw new Error(`driver: routes key ${key} twice`);
    out[key] = file;
  };
  for (const fileName of (lists.cores ?? new Map()).keys()) {
    const m = /^(.+)\.(core|seq|reset)$/.exec(fileName);
    if (!m) throw new Error(`driver: cores list file ${fileName}`);
    const key = `${m[2]}/${m[1]}`;
    const row = rows.get(key);
    if (!row) throw new Error(`driver: no engine key ${key} in section 2.4`);
    add(key, row.file);
  }
  for (const b of lists.build ?? []) {
    const row = rows.get(b.key);
    if (!row) throw new Error(`driver: build key ${b.key} is not a key of section 2.4`);
    if (typeof b.file !== 'string' || b.file === '' || isAbsolute(b.file)) throw new Error(`driver: build file of ${b.key}`);
    add(b.key, b.file.startsWith('$S/') ? b.file : row.where === 'scratch' ? `$S/${b.file}` : b.file);
  }
  for (const [key, file] of Object.entries(extra)) {
    if (key in out) throw new Error(`driver: extra key ${key} is also in the lists`);
    add(key, file);
  }
  return out;
}

// ----- regime.json (README 6.2, 11) -----

// writeRegime(out, {work}): one browser; browser.version(), and crossOriginIsolated and the tick through `config`;
// then Node's version, rustc's version line, the CPU model, the processor count, the steal and pid_max. `work` holds
// the server's store and logs and the profile while it runs and is removed after; it lies under $S (README 6.2 names
// no place for them).
export async function writeRegime(out, { work = null } = {}) {
  const dir = work ?? mkdtempSync(join(paths.S(), 'regime.'));
  if (!isAbsolute(dir) || !normalize(dir).startsWith(paths.S() + sep)) throw new Error('driver: the regime work directory is not under $S');
  mkdirSync(dir, { recursive: true });
  const srv = await startServer({ routes: {}, store: join(dir, 'store'), log: join(dir, 'regime.fetch.jsonl'),
    putlog: join(dir, 'regime.put.jsonl') });
  let sess = null;
  let rec;
  try {
    sess = await launch({ mode: 'persistent', profileDir: join(dir, 'profile') });
    await open(sess, `${srv.url}/page/host.html?s=regime&p=pre`);
    const cfg = await call(sess, { op: 'config' });
    if (cfg.ok !== true) throw new Error(`driver: config: ${cfg.error}`);
    const line = readFileSync('/proc/stat', 'utf8').split('\n').find((l) => /^cpu\s/.test(l));
    rec = {
      node: process.version,
      chromium: sess.browser.version(),
      crossOriginIsolated: cfg.crossOriginIsolated,
      tick_ms: cfg.tick_ms,
      ua: cfg.ua,
      hardwareConcurrency: cfg.hardwareConcurrency,
      rustc: execFileSync('rustc', ['+1.95.0', '--version'], { encoding: 'utf8' }).trim(),
      cpu_model: procfs.cpuModel(),
      processors: readFileSync('/proc/cpuinfo', 'utf8').split('\n').filter((l) => /^processor\s*:/.test(l)).length,
      steal: procfs.steal(),
      proc_stat_line: line,
      pid_max: procfs.pidMax(),
    };
  } finally {
    if (sess != null) await close(sess);
    await srv.stop();
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(resolve(out), JSON.stringify(rec, null, 1) + '\n');
  return rec;
}

// main(opts) -> exit code: --regime --out <file> [--work <dir>] (README conventions).
export async function main(opts) {
  if (opts.regime !== true || typeof opts.out !== 'string') { process.stderr.write(usage + '\n'); return 2; }
  try {
    await writeRegime(opts.out, { work: opts.work ?? null });
  } catch (e) {
    process.stderr.write(`driver: ${e.message}\n`);
    return 1;
  }
  return 0;
}

export function parse(argv) {
  const o = { regime: false, out: null, work: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--regime') o.regime = true;
    else if (a === '--out' && i + 1 < argv.length) o.out = argv[++i];
    else if (a === '--work' && i + 1 < argv.length) o.work = resolve(argv[++i]);
    else throw new Error(`${usage} (at ${a})`);
  }
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let opts;
  try { opts = parse(process.argv.slice(2)); } catch (e) { process.stderr.write(e.message + '\n'); process.exit(2); }
  process.exitCode = await main(opts);
}
