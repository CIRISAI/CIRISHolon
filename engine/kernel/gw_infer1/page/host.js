// page/host.js (U): the one page host (README 6.3 to 6.6; stake section 7, "The clock" and "Placement and load";
// stake section 8, G6 and G9). It sets window.GW = {ready, adapters, run}; the driver sends every command through
// `window.GW.run(cmd)` (README 6.4). The timing harness is timing/core.mjs, imported, never written again here.
// Bulk logits never cross page.evaluate: the page PUTs them to the server, with its own digest in X-Page-SHA256.

import { core as coreRow } from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';
import { digestOut, runBlock, warmup, WARMUP_PASSES } from '../timing/core.mjs';

const STEP_BYTES = 1024;
// README 7.4: a cold page imports every arm's adapter module, in this order, before t0, whatever the trial's arm.
const COLD_ADAPTERS = ['/arms/kernel.mjs', '/arms/rw.mjs', '/arms/ks.mjs', '/arms/ort.mjs', '/arms/rt.mjs'];
const ADAPTER_URL = /^\/arms\/[A-Za-z0-9_-]+\.mjs$/;

const query = new URL(globalThis.location.href).searchParams;
const PROBE = query.get('probe');
const TRIAL = query.get('t');

const modules = new Map();   // adapter URL -> module namespace, imported once per page (lazy per arm)
const insts = new Map();     // instance name -> {inst, arm, seqs: Map<name, {bytes, reset}>}

const thenable = (x) => x != null && typeof x.then === 'function';
const settle = async (x) => (thenable(x) ? await x : x);

// README 6.4 config and tick: the smallest positive difference of performance.now() over 100,000 consecutive reads.
function tick() {
  let best = Infinity;
  let prev = performance.now();
  for (let i = 0; i < 100000; i++) {
    const t = performance.now();
    const d = t - prev;
    if (d > 0 && d < best) best = d;
    prev = t;
  }
  return best === Infinity ? null : best;
}

async function adapter(url) {
  if (typeof url !== 'string' || !ADAPTER_URL.test(url)) throw new Error(`host: adapter ${url} is not /arms/<name>.mjs`);
  if (!modules.has(url)) modules.set(url, await import(url));
  return modules.get(url);
}

const keyOf = (url) => {
  const p = new URL(url, globalThis.location.href).pathname;
  return p.startsWith('/f/') ? decodeURIComponent(p.slice(3)) : null;
};

// One fetch of a URL with the default cache mode (README 9.13: no `cache` option in any run), the bytes whole.
async function fetchBytes(url) {
  const r = await fetch(url);
  if (r.status !== 200) throw new Error(`host: ${url} answered ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}

// The glue is fetched once and imported from a blob URL of those bytes: one module record per instance (README 6.5)
// and one fetch of the file in the log (README 9.13, row (i): every file of the arm fetched exactly once).
async function importGlue(bytes) {
  const u = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
  try { return await import(u); } finally { URL.revokeObjectURL(u); }
}

// The reset of a sequence entry: an integer, null, or the URL of a reset file (ASCII decimal step and one LF, README 3.1).
async function resetOf(s, inputs) {
  if (s.reset == null) return null;
  if (Number.isInteger(s.reset)) return s.reset;
  const b = await fetchBytes(s.reset);
  inputs.push({ role: 'reset', key: keyOf(s.reset), url: s.reset, bytes: b.length, sha256: await sha256hex(b) });
  const m = /^(\d+)\n$/.exec(new TextDecoder().decode(b));
  if (!m) throw new Error(`host: ${s.reset} is not a decimal step and LF`);
  return Number(m[1]);
}

// PUT /put?path=<path> with the page's digest; the server answers {sha256, bytes} (README 6.1, 6.6).
async function put(path, bytes, pageSha) {
  const body = bytes; // PLANT-P6
  const r = await fetch(`/put?path=${encodeURIComponent(path)}`, { method: 'PUT', headers: { 'X-Page-SHA256': pageSha }, body });
  if (r.status !== 200) throw new Error(`host: PUT ${path} answered ${r.status}`);
  return r.json();
}

const steal = async () => (await (await fetch('/steal')).json()).steal;

// load (README 6.4): every URL fetched once and digested; the glue imported from its bytes; create; the instance kept.
async function load(cmd) {
  if (typeof cmd.inst !== 'string' || cmd.inst === '') throw new Error('host: load names no instance');
  if (insts.has(cmd.inst)) throw new Error(`host: instance ${cmd.inst} is already loaded`);
  const inputs = [];
  const take = async (role, url) => {
    const b = await fetchBytes(url);
    inputs.push({ role, key: keyOf(url), url, bytes: b.length, sha256: await sha256hex(b) });
    return b;
  };
  const mod = await adapter(cmd.adapter);
  const files = cmd.files ?? {};
  let glue = null;
  if (files.glue != null) glue = await importGlue(await take('glue', files.glue));
  let wasm = null;
  if (files.wasm != null) wasm = await take('wasm', files.wasm);
  else if (typeof mod.wasmBytes === 'function') {
    // arms/neutral.mjs holds its own bytes (README 4): digested as an input with no URL.
    wasm = mod.wasmBytes();
    inputs.push({ role: 'wasm', key: null, url: null, bytes: wasm.length, sha256: await sha256hex(wasm) });
  }
  // ORT imports runtimeUrls.mjs itself (README 4); the host builds the URL and fetches nothing of it.
  const runtimeUrls = files.mjs != null ? { mjs: files.mjs } : null;
  if (files.mjs != null) inputs.push({ role: 'mjs', key: keyOf(files.mjs), url: files.mjs, bytes: null, sha256: null });
  let core = null;
  let sourceCore = null;
  if (cmd.core != null) {
    if (cmd.core.url != null) {
      const b = await take('core', cmd.core.url);
      core = { name: cmd.core.name, q: cmd.core.q, atoms: cmd.core.atoms, bytes: b };
      sourceCore = { name: cmd.core.name, sha256: inputs[inputs.length - 1].sha256 };
    } else {
      sourceCore = { name: cmd.core.name, sha256: cmd.core.sha256 ?? null };
    }
  }
  const graph = cmd.graph != null ? await take('graph', cmd.graph) : null;
  const dense = cmd.dense != null ? (await take('dense', cmd.dense)).buffer : null;
  const seqs = new Map();
  for (const s of cmd.seqs ?? []) {
    const bytes = await take('seq', s.url);
    seqs.set(s.name, { bytes, reset: await resetOf(s, inputs) });
  }
  const inst = await mod.create({ id: cmd.arm, source_core: sourceCore, wasm, glue, runtimeUrls, core, graph, dense,
    regime: regimeOf(mod, cmd), threads: 1 });
  insts.set(cmd.inst, { inst, arm: cmd.arm, seqs });
  return { error: null, inputs, info: await settle(inst.info()) };
}

// The regime: the command's, else the adapter's first (README 4 meta.regimes; the cold command names none).
const regimeOf = (mod, cmd) => cmd.regime ?? mod.meta?.regimes?.[0] ?? null;

// The source core of a cold trial's file: the <NAME> of core/<NAME>, graph/<NAME>.batch or dense/<NAME> (README 2.4).
function coreNameOf(url) {
  const m = /^(?:core|dense)\/([A-Za-z0-9_]+)$|^graph\/([A-Za-z0-9_]+)\.(?:batch|past)$/.exec(keyOf(url) ?? '');
  if (!m) throw new Error(`host: ${url} is not a core, graph or dense file of section 2.4`);
  return m[1] ?? m[2];
}

function instOf(name) {
  const r = insts.get(name);
  if (r == null) throw new Error(`host: no instance ${name}`);
  return r;
}

function seqOf(r, name) {
  const s = r.seqs.get(name);
  if (s == null) throw new Error(`host: sequence ${name} was not loaded with the instance`);
  return s;
}

// equality and run (README 6.4): pass on the sequence; the page digests the logits written and PUTs them.
async function passAndPut(cmd) {
  const r = instOf(cmd.inst);
  const s = seqOf(r, cmd.seq);
  const out = new Uint8Array(s.bytes.length * STEP_BYTES);
  const p = await settle(r.inst.pass(s.bytes, { resetAt: s.reset, out, offset: 0 }));
  const body = out.subarray(0, p.written * STEP_BYTES);
  const pageSha = await sha256hex(body);
  await put(`${cmd.put}.logits`, body, pageSha);
  return { steps: p.steps, written: p.written, refused: p.refused, page_sha256: pageSha, bytes: body.length };
}

// The 1,024 bytes of a Float32Array(256), copied.
function logitsBytes(v) {
  if (!(v instanceof Float32Array) || v.length !== 256) throw new Error('host: first() did not return 256 logits');
  return new Uint8Array(v.buffer, v.byteOffset, STEP_BYTES).slice();
}

// first (README 6.4): one step from a reset, the 1,024 bytes digested and PUT.
async function first(cmd) {
  const r = instOf(cmd.inst);
  const bytes = logitsBytes(await settle(r.inst.first(cmd.byte)));
  const pageSha = await sha256hex(bytes);
  await put(`${cmd.put}.logits`, bytes, pageSha);
  return { steps: 1, page_sha256: pageSha, bytes: STEP_BYTES };
}

// The hooks of README 6.4: /steal before t0 and after t1 of each pass, and the digest of the pass's out after t1.
const hooks = {
  before: async () => ({ steal_before: await steal() }),
  after: async (rec, out) => {
    const s = await steal();
    return { steal_after: s, sha256: rec.written == null ? null : await digestOut(out, rec.written) };
  },
};

// The sequence of a timed command: every instance holds it, with the same bytes.
async function timedSeq(names, seq) {
  let bytes = null;
  let digest = null;
  for (const n of names) {
    const b = seqOf(instOf(n), seq).bytes;
    const d = await sha256hex(b);
    if (digest != null && d !== digest) throw new Error(`host: instances hold different bytes for ${seq}`);
    bytes = b;
    digest = d;
  }
  return bytes;
}

// warmup (README 6.4, 7.2): WARMUP_PASSES passes of each instance, round robin, on the given sequence.
async function warm(cmd) {
  if (!Array.isArray(cmd.insts) || cmd.insts.length === 0) throw new Error('host: warmup names no instances');
  if (cmd.n != null && cmd.n !== WARMUP_PASSES) throw new Error(`host: warmup n is ${WARMUP_PASSES} (README 7.2)`);
  const seqBytes = await timedSeq(cmd.insts, cmd.seq);
  const passes = await warmup(cmd.insts.map((n) => [n, instOf(n).inst]), seqBytes, hooks);
  return { passes: passes.map((p) => ({ ...p, cell: cmd.cell ?? null, seq: cmd.seq })) };
}

// block (README 6.4, 7.2): one block of timing/core.mjs's runBlock.
async function block(cmd) {
  const used = [...new Set(cmd.order ?? [])];
  const seqBytes = await timedSeq(used, cmd.seq);
  const spec = { order: cmd.order, labels: cmd.labels, variants: cmd.variants, seq: cmd.seq, pair: cmd.pair,
    block: cmd.block, round: cmd.round };
  const passes = await runBlock(spec, used.map((n) => [n, instOf(n).inst]), { [cmd.seq]: seqBytes }, hooks);
  return { passes: passes.map((p) => ({ ...p, cell: cmd.cell ?? null })) };
}

// cold (README 6.4, 7.4): t0 immediately before the first fetch of the arm's first file; inside, every fetch of the
// arm's files, the glue import, create and first(byte) with the copy of its 1,024 bytes; t1 after the copy. The
// digests, the PUT to cold/<trial>.logits and the dispose come after t1.
async function cold(cmd) {
  const trial = cmd.trial ?? TRIAL;
  if (typeof trial !== 'string' || trial === '') throw new Error('host: a cold trial has no trial id');
  const mod = await adapter(cmd.adapter);
  const files = cmd.files ?? {};
  // The core's name and q, atoms come from the file's key (README 2.1); its digest is the driver's, before the command
  // is sent (README 12), so source_core carries no sha256 here and nothing is digested inside the window.
  const coreName = coreNameOf(cmd.core ?? cmd.graph ?? cmd.dense);
  const fetched = [];
  const take = async (role, url) => {
    const r = await fetch(url);
    const b = new Uint8Array(await r.arrayBuffer());
    fetched.push({ role, url, status: r.status, b });
    if (r.status !== 200) throw new Error(`host: ${url} answered ${r.status}`);
    return b;
  };
  const t0 = performance.now();
  let glue = null;
  if (files.glue != null) glue = await importGlue(await take('glue', files.glue));
  const wasm = files.wasm != null ? await take('wasm', files.wasm) : null;
  let core = null;
  if (cmd.core != null) {
    const row = coreRow(coreName);
    core = { name: row.name, q: row.q, atoms: row.atoms, bytes: await take('core', cmd.core) };
  }
  const graph = cmd.graph != null ? await take('graph', cmd.graph) : null;
  const dense = cmd.dense != null ? (await take('dense', cmd.dense)).buffer : null;
  const inst = await mod.create({ id: cmd.arm, source_core: { name: coreName, sha256: null }, wasm, glue,
    runtimeUrls: files.mjs != null ? { mjs: files.mjs } : null, core, graph, dense, regime: regimeOf(mod, cmd), threads: 1 });
  let v = inst.first(cmd.byte ?? 0x41);
  if (thenable(v)) v = await v;
  const copy = new Uint8Array(STEP_BYTES);
  copy.set(new Uint8Array(v.buffer, v.byteOffset, STEP_BYTES));
  const t1 = performance.now();
  const inputs = [];
  for (const f of fetched) inputs.push({ role: f.role, key: keyOf(f.url), url: f.url, bytes: f.b.length, sha256: await sha256hex(f.b) });
  const digest = await sha256hex(copy);
  await put(`cold/${trial}.logits`, copy, digest);
  const info = await settle(inst.info());
  await settle(inst.dispose());
  return { ms: t1 - t0, steps: 1, sha256: digest, inputs, info };
}

async function dispose(cmd) {
  const r = instOf(cmd.inst);
  await settle(r.inst.dispose());
  insts.delete(cmd.inst);
  return {};
}

const OPS = {
  config: async () => ({ crossOriginIsolated: globalThis.crossOriginIsolated === true, tick_ms: tick(),
    ua: navigator.userAgent, hardwareConcurrency: navigator.hardwareConcurrency }),
  tick: async () => ({ tick_ms: tick() }),
  load, equality: passAndPut, run: passAndPut, first, warmup: warm, block, cold, dispose,
};

// run(cmd) -> result: {ok: true, ...the fields of README 6.4} or {ok: false, error}. README 6.3: every op is refused
// when crossOriginIsolated is false; the P10c probe (probe=regime) only measures, through config and tick.
async function run(cmd) {
  try {
    const op = cmd?.op;
    if (!Object.hasOwn(OPS, op)) throw new Error(`host: unknown op ${op}`);
    if (PROBE === 'regime') {
      if (op !== 'config' && op !== 'tick') throw new Error('host: the probe page only measures (config, tick)');
    } else if (globalThis.crossOriginIsolated !== true) {
      throw new Error('host: the page is not cross-origin isolated');
    }
    return { ok: true, ...(await OPS[op](cmd)) };
  } catch (e) {
    return { ok: false, error: String(e?.message ?? e) };
  }
}

// Boot: a cold page (t= in its URL) imports the five adapters first and reports each (README 7.4); then GW is ready.
const adapters = [];
if (TRIAL != null && PROBE == null && globalThis.crossOriginIsolated === true) {
  for (const url of COLD_ADAPTERS) {
    try { await adapter(url); adapters.push({ url, ok: true }); } catch (e) { adapters.push({ url, ok: false, error: String(e?.message ?? e) }); }
  }
}
globalThis.GW = Object.freeze({ ready: true, adapters, run });
