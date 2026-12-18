// SPEC_S1X amendment 8: XW1 (bits), XW4's module lines (no import, no memory.grow, memory 1784 1784 before and after) and XW5
// (identities on the kernel). Replays w_calls/<script>.calls on kernel.wasm with wframes' table files and compares every record
// with pinsw.json (written by holon-kernel-ref's pinw.rs in kernel mode).
// usage: node gatew.mjs <tables_dir> [--wasm kernel.wasm] [--pins pinsw.json] [--scripts w-net,...] [--ref <dir of the referee's
//        records>] [--out <dir for the kernel's records>] [--units <dir for the device's unit records>] [--no-xw5] [--src <fragments>]
// exit 0 green, 1 red; every red row printed (M-FIRST-VIOLATION-ONLY).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const tdir = argv[0];
if (!tdir || tdir.startsWith('--')) { console.error('usage: node gatew.mjs <tables_dir> [--wasm f] [--pins f] [--scripts a,b] [--ref dir] [--out dir]'); process.exit(2); }
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const pins = JSON.parse(readFileSync(opt('--pins', join(here, 'pinsw.json')), 'utf8'));
const callsDir = opt('--calls', join(here, 'w_calls'));
const names = opt('--scripts', 'w-net,w-aphys,w-grid,w-solve,w-refuse').split(',');
const refDir = opt('--ref', null);
const outDir = opt('--out', null);
if (outDir) mkdirSync(outDir, { recursive: true });
const unitDir = opt('--units', null);
if (unitDir) mkdirSync(unitDir, { recursive: true });
const PAGES = 1784;

const bad = [];
const say = (s) => console.log(s);
const wasmBytes = readFileSync(wasmPath);
const mod = new WebAssembly.Module(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
if (imports.length) {
  say(`XW4 module: imports ${imports.length} (${imports.map((i) => i.module + '.' + i.name).join(', ')}), want none`);
  say('GATEW RED: XW4 module');
  process.exit(1);
}
const newK = () => new WebAssembly.Instance(mod, {}).exports;
let K = newK();
const pagesBefore = K.memory.buffer.byteLength / 65536;
const HEADW = K.sxw_base(0);
const TAB = [K.sxw_base(10), K.sxw_base(11), K.sxw_base(12)];
const NREC = 74;

// FNV-1a 64 over the little-endian bytes of u64 words, on two 32-bit halves (P = 2^40 + 435)
function fnvBytes(u8, st) {
  let lo = st[0], hi = st[1];
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435;
    const nlo = t >>> 0;
    const carry = (t - nlo) / 4294967296;
    hi = (Math.imul(hi, 435) + carry + (lo << 8)) >>> 0;
    lo = nlo;
  }
  st[0] = lo; st[1] = hi;
}
const FNV0 = () => [0x84222325, 0xcbf29ce4];
const fnvOf = (u8) => { const st = FNV0(); fnvBytes(u8, st); return (BigInt(st[1]) << 32n) | BigInt(st[0]); };
const tmp = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true); };
const bitsF64 = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
const hex = (b) => b.toString(16).padStart(16, '0');
const isZero = (b) => b === 0n || b === 0x8000000000000000n;

// ---- the tables
const tabCache = new Map();
function table(name) {
  if (tabCache.has(name)) return tabCache.get(name);
  const buf = readFileSync(join(tdir, name + '.bin'));
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const m = Number(dv.getBigUint64(0, true));
  const t = { m, decays: dv.getFloat64(8, true), bytes: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength), fnv: fnvOf(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)) };
  tabCache.set(name, t);
  return t;
}
{
  let n = 0; const wrong = [];
  for (const [name, p] of Object.entries(pins.tables)) {
    const t = table(name); n++;
    if (t.m !== p.m || hex(t.fnv) !== p.fnv) wrong.push(name);
  }
  say(`XW1 tables: ${n - wrong.length}/${n} table files match their pinned m and digest${wrong.length ? ': ' + wrong.join(' ') : ''}`);
  if (wrong.length) bad.push('XW1 tables');
}

// ---- one call
const loaded = [null, null, null];
function writeTable(t, tb) {
  const u8 = new Uint8Array(K.memory.buffer);
  const m = tb.m;
  u8.set(tb.bytes.subarray(16, 16 + 8 * m), TAB[t]);
  u8.set(tb.bytes.subarray(16 + 8 * m, 16 + 16 * m), TAB[t] + 0x400000);
  u8.set(tb.bytes.subarray(16 + 16 * m, 16 + 24 * m), TAB[t] + 0x800000);
  loaded[t] = tb;
}
function record(ret, isI32) {
  const dv = new DataView(K.memory.buffer);
  const u8 = new Uint8Array(K.memory.buffer);
  const r = [isI32 ? BigInt(ret >>> 0) : f64bits(ret), isI32 ? 1n : 0n];
  for (let i = 0; i < 32; i++) r.push(dv.getBigUint64(HEADW + 8 * i, true));
  for (let i = 0; i < 32; i++) r.push(dv.getBigUint64(HEADW + 0x200 + 8 * i, true));
  r.push(fnvOf(u8.subarray(HEADW + 0x400, HEADW + 0xC00)));
  r.push(fnvOf(u8.subarray(HEADW + 0xC00, HEADW + 0x1000)));
  for (const o of [0x1000, 0x3000, 0x5000, 0x7000, 0x9000]) r.push(fnvOf(u8.subarray(HEADW + o, HEADW + o + 0x2000)));
  r.push(fnvOf(u8.subarray(HEADW + 0xB000, HEADW + 0x13000)));
  return r;
}
const parse = (line) => line.split(' ');
const X = (s) => bitsF64(s);
function call(w) {
  const dv = new DataView(K.memory.buffer);
  switch (w[0]) {
    case 'I': K.sxw_init(); return [0, true];
    case 'T': writeTable(+w[1], table(w[2])); return [0, true];
    case 'W': dv.setFloat64(TAB[+w[1]] + 0x400000 * +w[2] + 8 * +w[3], X(w[4]), true); return [0, true];
    case 'F': return [K.sxw_frames(+w[1], +w[2], X(w[3]), X(w[4])), true];
    case 'FO': { const tb = loaded[+w[1]]; return [K.sxw_frames(+w[1], tb.m, tb.decays, X(w[2])), true]; }
    case 'N': return [K.sxw_net(+w[1], X(w[2]), X(w[3])), false];
    case 'A': return [K.sxw_aphys(X(w[1]), X(w[2])), false];
    case 'G': return [K.sxw_grid(X(w[1]), +w[2], X(w[3]), X(w[4])), true];
    case 'S': return [K.sxw_solve(X(w[1]), X(w[2]), X(w[3]), X(w[4]), X(w[5]), X(w[6]), X(w[7]), X(w[8]), +w[9]), true];
    case 'D': return [K.sxw_direct(X(w[1])), true];
    case 'R': return [K.sxw_rhs(X(w[1])), false];
    case 'B': return [K.sxw_base(+w[1]), true];
    case 'E': dv.setFloat64(HEADW + (w[1] === '1' ? 0x5000 : 0x7000) + 8 * +w[2], X(w[3]), true); return [0, true];
    default: throw new Error('unknown call ' + w[0]);
  }
}

// ---- XW1: every script against its pins
const traps = [];
const allRecs = {};
for (const name of names) {
  const p = pins.scripts[name];
  if (!p) { say(`XW1 ${name}: no pins`); bad.push('XW1 ' + name); continue; }
  K = newK();
  const lines = readFileSync(join(callsDir, name + '.calls'), 'utf8').trim().split('\n').map(parse);
  const recs = [];
  const st = FNV0();
  const t0 = Date.now();
  for (let ci = 0; ci < lines.length; ci++) {
    let rec;
    try {
      const [ret, isI32] = call(lines[ci]);
      rec = record(ret, isI32);
    } catch (e) {
      traps.push(`${name} call ${ci} (${lines[ci][0]}): trap ${e.message}`);
      rec = new Array(NREC).fill(0xdeadn);
    }
    recs.push(rec);
    const b = new Uint8Array(8 * NREC); const dv = new DataView(b.buffer);
    rec.forEach((v, i) => dv.setBigUint64(8 * i, v, true));
    fnvBytes(b, st);
  }
  const d = hex((BigInt(st[1]) << 32n) | BigInt(st[0]));
  allRecs[name] = recs;
  if (outDir) {
    const b = Buffer.alloc(8 * NREC * recs.length);
    recs.forEach((r, j) => r.forEach((v, i) => b.writeBigUInt64LE(v, 8 * (NREC * j + i))));
    writeFileSync(join(outDir, name + '.bin'), b);
  }
  const ok = d === p.digest && lines.length === p.calls;
  let detail = '';
  if (!ok && refDir) {
    const rb = readFileSync(join(refDir, name + '.bin'));
    const diffs = [];
    for (let j = 0; j < recs.length; j++) {
      for (let i = 0; i < NREC; i++) {
        if (rb.readBigUInt64LE(8 * (NREC * j + i)) !== recs[j][i]) { diffs.push(`${j}(${lines[j][0]}) word ${i}`); break; }
      }
    }
    detail = `; ${diffs.length} calls differ: ${diffs.slice(0, 12).join(', ')}${diffs.length > 12 ? ', ...' : ''}`;
  }
  say(`XW1 ${name}: ${lines.length} calls, digest ${d} ${ok ? 'equal to the pin' : 'DIFFERS from ' + p.digest}${detail} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (!ok) bad.push('XW1 ' + name);
}
for (const t of traps) say('XW1 RED ' + t);
if (traps.length) bad.push('XW1 traps');

// ---- XW4's module lines
{
  const srcDir = opt('--src', join(here, 'src'));
  const src = readdirSync(srcDir).filter((f) => f.endsWith('.wat')).map((f) => readFileSync(join(srcDir, f), 'utf8')).join('\n');
  const nGrow = src.split('\n').filter((l) => !/^\s*;;/.test(l) && /memory\.grow/.test(l)).length;
  const memLine = (src.match(/\(memory \(export "memory"\) \d+ \d+\)/) || ['none'])[0];
  const pagesAfter = K.memory.buffer.byteLength / 65536;
  const reg = imports.length === 0 && nGrow === 0 && memLine === `(memory (export "memory") ${PAGES} ${PAGES})` && pagesBefore === PAGES && pagesAfter === PAGES;
  say(`XW4 module: imports ${imports.length}, memory.grow ${nGrow}, ${memLine}, memory ${pagesBefore} -> ${pagesAfter} pages (want ${PAGES})`);
  if (!reg) bad.push('XW4 module');
}

// ---- XW5: identities on the kernel
if (!argv.includes('--no-xw5') && names.includes('w-net') && names.includes('w-aphys') && names.includes('w-grid')) {
  const hdr = (o) => new DataView(K.memory.buffer).getFloat64(HEADW + o, true);
  // (i), (ii): w-net's nets at kappa = 0, p = 0, p = 1
  {
    const lines = readFileSync(join(callsDir, 'w-net.calls'), 'utf8').trim().split('\n').map(parse);
    let n = 0, held = 0;
    lines.forEach((w, j) => {
      if (w[0] !== 'N') return;
      const p = X(w[2]), k = X(w[3]);
      if (!(k === 0 || p === 0 || p === 1)) return;
      n++;
      if (isZero(allRecs['w-net'][j][0])) held++; else say(`XW5 RED (i/ii) w-net call ${j}: net ${allRecs['w-net'][j][0].toString(16)} at p = ${p}, kappa = ${k}`);
    });
    say(`XW5 (i, ii) a read that does not change: net exactly +-0 at kappa = 0, p = 0, p = 1: ${held}/${n}`);
    if (held !== n || n === 0) bad.push('XW5 (i, ii)');
  }
  // (iii): sxw_aphys against section 2.2 formed by the host from two sxw_net returns
  {
    K = newK();
    const lines = readFileSync(join(callsDir, 'w-aphys.calls'), 'utf8').trim().split('\n').map(parse);
    let n = 0, held = 0;
    for (const w of lines) {
      if (w[0] !== 'A') { call(w); continue; }
      const [a] = call(w);
      const p = X(w[1]), k = X(w[2]);
      const n1 = K.sxw_net(1, p, k), n2 = K.sxw_net(2, p, k);
      const l1 = hdr(128), l2 = hdr(136);
      const host = 0.5 * (2.0 * (l2 * n2) - l1 * n1);
      n++;
      if (f64bits(host) === f64bits(a)) held++; else say(`XW5 RED (iii) aphys ${a} against the host's ${host}`);
    }
    say(`XW5 (iii) sxw_aphys equals 0.5 ((2 (n2 net2)) - (n1 net1)) from two sxw_net returns: ${held}/${n}`);
    if (held !== n || n === 0) bad.push('XW5 (iii)');
  }
  // (iv): sxw_grid's A[i] against sxw_aphys(p, KAP[i])
  {
    K = newK();
    const lines = readFileSync(join(callsDir, 'w-grid.calls'), 'utf8').trim().split('\n').map(parse);
    let n = 0, held = 0;
    for (const w of lines) {
      const [r] = call(w);
      if (w[0] !== 'G' || r === 0) continue;
      const dv = new DataView(K.memory.buffer);
      const ng = r, p = X(w[1]);
      const A = [], KP = [];
      for (let i = 0; i < ng; i++) { A.push(dv.getFloat64(HEADW + 0x9000 + 8 * i, true)); KP.push(dv.getFloat64(HEADW + 0x3000 + 8 * i, true)); }
      for (let i = 0; i < ng; i++) {
        const a = K.sxw_aphys(p, KP[i]); n++;
        if (f64bits(a) === f64bits(A[i])) held++; else say(`XW5 RED (iv) grid A[${i}] ${A[i]} against sxw_aphys ${a}`);
      }
    }
    say(`XW5 (iv) sxw_grid's A[i] equals sxw_aphys(p, KAP[i]): ${held}/${n}`);
    if (held !== n || n === 0) bad.push('XW5 (iv)');
  }
  // printed, deciding nothing: |rhs(n*) - n*| / n* at every root of w-solve
  if (names.includes('w-solve')) {
    K = newK();
    const lines = readFileSync(join(callsDir, 'w-solve.calls'), 'utf8').trim().split('\n').map(parse);
    let worst = 0, nr = 0;
    for (const w of lines) {
      const [r] = call(w);
      if (w[0] === 'S' && r > 0) {
        const dv = new DataView(K.memory.buffer);
        for (let q = 0; q < r; q++) {
          const x = dv.getFloat64(HEADW + 0x400 + 32 * q, true);
          const v = K.sxw_rhs(x); nr++;
          worst = Math.max(worst, Math.abs(v - x) / x);
        }
      }
    }
    say(`XW5 printed: the roots' own residual |rhs(n*) - n*| / n* over ${nr} roots of w-solve, largest ${worst.toExponential(3)}`);
  }
}

if (bad.length) { say(`GATEW RED: ${bad.join('; ')}`); process.exit(1); }
say('GATEW GREEN');
