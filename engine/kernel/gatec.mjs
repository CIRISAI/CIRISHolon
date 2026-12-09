// SPEC_S1X amendment 7, XC1 (bits): every pin of lane C (pinsc.json, written by holon-kernel-ref's pinc.rs in kernel mode) from the
// kernel equals the referee's: the record scripts (each call's outputs' FNV-1a digest, its refusal count and its first record), POW3
// in full, and the exports (pairsum, slab, chain, the cube and the line); the contract's refusals (section 6); and the regime
// (no import, memory 1784 1784 before and after, the lane's exports present).
// usage: node gatec.mjs [kernel.wasm] [pinsc.json]      exit 0 green, 1 red; one line per check.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] || join(here, 'kernel.wasm');
const pinsPath = process.argv[3] || join(here, 'pinsc.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const imports = WebAssembly.Module.imports(mod);
if (imports.length) {
  console.log(`XC1 regime: imports ${imports.length} (${imports.map((i) => i.module + '.' + i.name).join(', ')}), want 0`);
  console.log('XC1 RED: regime');
  process.exit(1);
}
const inst = new WebAssembly.Instance(mod, {});
const K = inst.exports;
const mem = K.memory;
const pagesBefore = mem.buffer.byteLength / 65536;
const HEADC = 0x38E0000, PAR = HEADC + 0x40, OUTC = HEADC + 0x80, LINE = HEADC + 0x1000, PAIR = HEADC + 0x4000, CIO = HEADC + 0xCF000;
const POW3 = HEADC + 0xDF000, FFT = HEADC + 0x100000;
const dv = () => new DataView(mem.buffer);
const bits = (s) => BigInt('0x' + s);
const fnv = (list) => {
  let h = 0xcbf29ce484222325n;
  for (const b0 of list) { let b = b0; for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } }
  return h.toString(16).padStart(16, '0');
};
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const f64of = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, bits(s), true); return d.getFloat64(0, true); };
const bad = [];
const say = (s) => console.log(s);
const hx = (b) => b.toString(16).padStart(16, '0');

// the records of a call: explicit, or a sweep of one base record (walkc.rs Batch::records)
function records(c) {
  if (c.recs) return c.recs.map((r) => r.map(bits));
  const base = c.base.map(bits);
  const out = [];
  for (let i = c.sweep.i0; i < c.sweep.i0 + c.sweep.n; i++) {
    const r = base.slice();
    const k = c.sweep.kind;
    if (k === 'm') {
      const l = Number(f64of(c.base[0]));
      const m = [i % l, Math.floor(i / l) % l, Math.floor(i / (l * l))];
      for (let a = 0; a < 3; a++) r[1 + a] = f64bits(m[a]);
    } else if (k === 'alias') {
      const bi = 3 ** Number(f64of(c.base[0]));
      const m = [i % bi, Math.floor(i / bi) % bi, Math.floor(i / (bi * bi))];
      for (let a = 0; a < 3; a++) r[10 + a] = f64bits(m[a]);
    } else r[c.sweep.at] = f64bits(i);
    out.push(r);
  }
  return out;
}
function runBatch(f, recs) {
  const d = dv();
  recs.forEach((r, i) => r.forEach((b, j) => d.setBigUint64(CIO + 512 * i + 8 * j, b, true)));
  let ret;
  try { ret = K.sxc_batch(f, recs.length); } catch (e) { return { trap: String(e) }; }
  const d2 = dv();
  const outs = recs.map((_, i) => Array.from({ length: 48 }, (_, j) => d2.getBigUint64(CIO + 512 * i + 128 + 8 * j, true)));
  return { ret, outs };
}

K.sxc_init();
// ---- POW3
{
  const d = dv();
  const got = Array.from({ length: 81 }, (_, i) => d.getBigUint64(POW3 + 8 * i, true));
  const nb = got.filter((b, i) => b !== bits(pins.pow3[i])).length;
  say(`XC1 POW3: ${81 - nb}/81 entries equal in bits`);
  if (nb) bad.push('POW3');
}
// ---- the record scripts
for (const s of pins.scripts) {
  let calls = 0, nbad = 0, recsN = 0, first = null;
  for (const c of s.calls) {
    const recs = records(c);
    const r = runBatch(c.fn, recs);
    calls++; recsN += recs.length;
    if (r.trap) { nbad++; if (!first) first = `fn ${c.fn}: TRAP ${r.trap}`; continue; }
    const dg = fnv(r.outs.flat());
    const refused = recs.length - r.ret;
    const firstOk = c.first.every((w, j) => bits(w) === r.outs[0][j]);
    if (dg !== c.digest || refused !== c.refused || !firstOk) {
      nbad++;
      if (!first) {
        const k = c.first.findIndex((w, j) => bits(w) !== r.outs[0][j]);
        first = `fn ${c.fn}: digest ${dg}/${c.digest}, refused ${refused}/${c.refused}` + (k >= 0 ? `, first record O${k} kernel ${hx(r.outs[0][k])} referee ${c.first[k]}` : '');
      }
    }
  }
  say(`XC1 ${s.name}: ${calls - nbad}/${calls} calls equal (${recsN} records)${first ? ' (first: ' + first + ')' : ''}`);
  if (nbad) bad.push(s.name);
}
// ---- the exports
{
  const tally = {};
  const note = (op, ok, msg) => { tally[op] = tally[op] || [0, 0, null]; tally[op][0]++; if (!ok) { tally[op][1]++; if (!tally[op][2]) tally[op][2] = msg; } };
  for (const e of pins.exports) {
    const d = dv();
    if (e.op === 'pairsum') {
      e.pair.forEach((s, i) => d.setBigUint64(PAIR + 8 * i, bits(s), true));
      const g = f64bits(K.sxc_pairsum(e.n));
      note('pairsum', g === bits(e.out[0]), `n ${e.n}: ${hx(g)} want ${e.out[0]}`);
    } else if (e.op === 'slab') {
      e.pair.forEach((s, i) => d.setBigUint64(PAIR + 8 * i, bits(s), true));
      const g = f64bits(K.sxc_slab(e.L, e.R, e.win));
      note('slab', g === bits(e.out[0]), `L ${e.L} R ${e.R} win ${e.win}: ${hx(g)} want ${e.out[0]}`);
    } else if (e.op === 'chain') {
      e.par.forEach((s, i) => d.setBigUint64(PAR + 8 * i, bits(s), true));
      const ret = K.sxc_chain(e.L, e.R, e.axis, e.p, e.state, e.cone, e.mb, e.mc, e.drop);
      const d2 = dv();
      const g = [0, 1, 2, 3].map((i) => d2.getBigUint64(OUTC + 8 * i, true));
      const ok = ret === 1 && g.every((b, i) => b === bits(e.out[i]));
      note('chain', ok, `L ${e.L} R ${e.R} axis ${e.axis} state ${e.state} cone ${e.cone} drop ${e.drop} (${e.mb},${e.mc}): ret ${ret}, ${g.map(hx).join(' ')} want ${e.out.join(' ')}`);
    } else if (e.op === 'fft') {
      e.in.forEach((s, i) => d.setBigUint64(FFT + 8 * i, bits(s), true));
      const n = e.in.length;
      const r1 = K.sxc_fft(e.n, 0);
      const fwd = fnv(Array.from({ length: n }, (_, i) => dv().getBigUint64(FFT + 8 * i, true)));
      const r2 = K.sxc_fft(e.n, 1);
      const inv = fnv(Array.from({ length: n }, (_, i) => dv().getBigUint64(FFT + 8 * i, true)));
      note('fft', r1 === 1 && r2 === 1 && fwd === e.fwd && inv === e.inv, `forward ${fwd}/${e.fwd}, inverse ${inv}/${e.inv}`);
    } else if (e.op === 'line') {
      const n = e.in.length;
      for (const [inv, want] of [[0, e.fwd], [1, e.inv]]) {
        e.in.forEach((s, i) => dv().setBigUint64(LINE + 8 * i, bits(s), true));
        const r = K.sxc_line(e.N, inv);
        const g = fnv(Array.from({ length: n }, (_, i) => dv().getBigUint64(LINE + 8 * i, true)));
        note('line', r === 1 && g === want, `N ${e.N} inv ${inv}: ${g}/${want}`);
      }
    }
  }
  for (const [op, [n, nb, msg]] of Object.entries(tally)) {
    say(`XC1 export ${op}: ${n - nb}/${n} equal${msg ? ' (first: ' + msg + ')' : ''}`);
    if (nb) bad.push(`export ${op}`);
  }
}
// ---- the contract's refusals (section 6): each refused call returns its refusal value and adds one to sxc_refusals
{
  K.sxc_init();
  const cases = [
    ['unknown fn 0', () => K.sxc_batch(0, 1), -1], ['unknown fn 16', () => K.sxc_batch(16, 1), -1],
    ['count 0', () => K.sxc_batch(1, 0), -1], ['count 129', () => K.sxc_batch(1, 129), -1],
    ['pairsum n 0', () => f64bits(K.sxc_pairsum(0)), 0n], ['pairsum n 65537', () => f64bits(K.sxc_pairsum(65537)), 0n],
    ['chain R 65', () => K.sxc_chain(512, 65, 0, 0, 2, 0, 0, 0, -1), 0], ['chain R > L/2', () => K.sxc_chain(48, 25, 0, 0, 2, 0, 0, 0, -1), 0],
    ['chain L 514', () => K.sxc_chain(514, 3, 0, 0, 2, 0, 0, 0, -1), 0], ['chain drop -2', () => K.sxc_chain(48, 3, 0, 0, 2, 0, 0, 0, -2), 0],
    ['chain drop R', () => K.sxc_chain(48, 3, 0, 0, 2, 0, 0, 0, 3), 0],
    ['fft n 4', () => K.sxc_fft(4, 0), 0], ['line N 2187', () => K.sxc_line(2187, 0), 0], ['line N 10', () => K.sxc_line(10, 0), 0],
  ];
  let nb = 0, first = null;
  cases.forEach(([name, call, want], i) => {
    let got; try { got = call(); } catch (e) { got = 'TRAP ' + e; }
    const ok = got === want && K.sxc_refusals() === i + 1;
    if (!ok) { nb++; if (!first) first = `${name}: ${got} want ${want}, refusals ${K.sxc_refusals()}`; }
  });
  say(`XC1 refuse (exports): ${cases.length - nb}/${cases.length} refused as the contract says${first ? ' (first: ' + first + ')' : ''}`);
  if (nb) bad.push('refuse exports');
}
// ---- the regime
const pagesAfter = mem.buffer.byteLength / 65536;
const printed = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const nGrow = (printed.match(/memory\.grow/g) || []).length;
const memLine = (printed.match(/\(memory \(;0;\)[^\n]*/) || [''])[0];
const want = ['sxc_init', 'sxc_refusals', 'sxc_batch', 'sxc_pairsum', 'sxc_slab', 'sxc_chain', 'sxc_fft', 'sxc_line'];
const missing = want.filter((n) => typeof K[n] !== 'function');
const reg = imports.length === 0 && pagesBefore === 1784 && pagesAfter === 1784 && nGrow === 0 && /1784 1784/.test(memLine) && missing.length === 0;
say(`XC1 regime: imports ${imports.length}, memory.grow ${nGrow}, ${memLine.trim()}, memory ${pagesBefore} -> ${pagesAfter} pages (want 1784), exports ${want.length - missing.length}/${want.length}`);
if (!reg) bad.push('regime');
say(bad.length ? `XC1 RED: ${bad.join('; ')}` : 'XC1 GREEN');
process.exit(bad.length ? 1 : 0);
