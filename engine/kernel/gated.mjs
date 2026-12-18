// SPEC_S1X amendment 7, XD1 (bits): every pin of lane D (pinsd.json, written by holon-kernel-ref's pind.rs in kernel mode) from the
// kernel equals the referee's: KTAB in full (both rules, a data segment), KBLD after sxd_kernel(0) and the planted build after
// sxd_kernel(1) (digests), the record scripts, the coherent kernels A^(4) and A^(6) (digests of COH) and p^ctl; the contract's
// refusals; and the regime (no import, memory 1785 1785, the lane's exports present).
// usage: node gated.mjs [kernel.wasm] [pinsd.json]      exit 0 green, 1 red; one line per check.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] || join(here, 'kernel.wasm');
const pinsPath = process.argv[3] || join(here, 'pinsd.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const imports = WebAssembly.Module.imports(mod);
if (imports.length) {
  console.log(`XD1 regime: imports ${imports.length} (${imports.map((i) => i.module + '.' + i.name).join(', ')}), want 0`);
  console.log('XD1 RED: regime');
  process.exit(1);
}
const inst = new WebAssembly.Instance(mod, {});
const K = inst.exports;
const mem = K.memory;
const pagesBefore = mem.buffer.byteLength / 65536;
const HEADD = 0x3AE0000, DIO = HEADD + 0x1000, KTAB = HEADD + 0x11000, KBLD = HEADD + 0x13000, COH0 = HEADD + 0x14000, COH1 = HEADD + 0x37000;
const dv = () => new DataView(mem.buffer);
const bits = (s) => BigInt('0x' + s);
const fnv = (list) => {
  let h = 0xcbf29ce484222325n;
  for (const b0 of list) { let b = b0; for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } }
  return h.toString(16).padStart(16, '0');
};
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const bad = [];
const say = (s) => console.log(s);
const hx = (b) => b.toString(16).padStart(16, '0');
const words = (at, n) => { const d = dv(); return Array.from({ length: n }, (_, i) => d.getBigUint64(at + 8 * i, true)); };

function records(c) {
  if (c.recs) return c.recs.map((r) => r.map(bits));
  const base = c.base.map(bits);
  const out = [];
  for (let i = c.sweep.i0; i < c.sweep.i0 + c.sweep.n; i++) { const r = base.slice(); r[c.sweep.at] = f64bits(i); out.push(r); }
  return out;
}
function runBatch(f, recs) {
  const d = dv();
  recs.forEach((r, i) => r.forEach((b, j) => d.setBigUint64(DIO + 512 * i + 8 * j, b, true)));
  let ret;
  try { ret = K.sxd_batch(f, recs.length); } catch (e) { return { trap: String(e) }; }
  const d2 = dv();
  return { ret, outs: recs.map((_, i) => Array.from({ length: 48 }, (_, j) => d2.getBigUint64(DIO + 512 * i + 128 + 8 * j, true))) };
}

K.sxd_init();
// ---- KTAB, KBLD
{
  const got = words(KTAB, 864);
  const nb = got.filter((b, i) => b !== bits(pins.ktab[i])).length;
  say(`XD1 KTAB: ${864 - nb}/864 entries equal in bits (both rules)`);
  if (nb) bad.push('KTAB');
  const r1 = K.sxd_kernel(1);
  const planted = fnv(words(KBLD, 432));
  const r0 = K.sxd_kernel(0);
  const built = fnv(words(KBLD, 432));
  const ok = r0 === 1 && r1 === 1 && built === pins.kbld && planted === pins.kbld_plant;
  say(`XD1 KBLD: sxd_kernel(0) digest ${built}/${pins.kbld}, sxd_kernel(1) digest ${planted}/${pins.kbld_plant}`);
  if (!ok) bad.push('KBLD');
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
  say(`XD1 ${s.name}: ${calls - nbad}/${calls} calls equal (${recsN} records)${first ? ' (first: ' + first + ')' : ''}`);
  if (nbad) bad.push(s.name);
}
// ---- the coherent kernels and p^ctl, in the order pind.rs writes them
{
  let n = 0, nb = 0, first = null;
  for (const e of pins.exports) {
    n++;
    let ok, msg;
    if (e.op === 'coh') {
      const r = K.sxd_coh(e.n);
      const s = 2 * e.n + 1;
      const g = fnv(words((e.n - 1) % 2 === 0 ? COH0 : COH1, s * s * s * 8));
      ok = r === 1 && g === e.digest; msg = `coh ${e.n}: ${g}/${e.digest}`;
    } else {
      if (e.n === 1) K.sxd_coh(1);
      const g = f64bits(K.sxd_pctl(e.n, e.l));
      ok = g === bits(e.out); msg = `pctl ${e.n} ${e.l}: ${hx(g)}/${e.out}`;
    }
    if (!ok) { nb++; if (!first) first = msg; }
  }
  say(`XD1 exports (coh, pctl): ${n - nb}/${n} equal${first ? ' (first: ' + first + ')' : ''}`);
  if (nb) bad.push('coh');
}
// ---- the contract's refusals
{
  K.sxd_init();
  const cases = [
    ['unknown fn 0', () => K.sxd_batch(0, 1), -1], ['unknown fn 5', () => K.sxd_batch(5, 1), -1],
    ['count 0', () => K.sxd_batch(1, 0), -1], ['count 129', () => K.sxd_batch(1, 129), -1],
    ['kernel plant 2', () => K.sxd_kernel(2), 0], ['coh 0', () => K.sxd_coh(0), 0], ['coh 7', () => K.sxd_coh(7), 0],
    ['pctl n not built', () => f64bits(K.sxd_pctl(3, 9)), 0n],
  ];
  let nb = 0, first = null;
  cases.forEach(([name, call, want], i) => {
    let got; try { got = call(); } catch (e) { got = 'TRAP ' + e; }
    const ok = got === want && K.sxd_refusals() === i + 1;
    if (!ok) { nb++; if (!first) first = `${name}: ${got} want ${want}, refusals ${K.sxd_refusals()}`; }
  });
  say(`XD1 refuse (exports): ${cases.length - nb}/${cases.length} refused as the contract says${first ? ' (first: ' + first + ')' : ''}`);
  if (nb) bad.push('refuse exports');
}
// ---- the regime
const pagesAfter = mem.buffer.byteLength / 65536;
const printed = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const nGrow = (printed.match(/memory\.grow/g) || []).length;
const memLine = (printed.match(/\(memory \(;0;\)[^\n]*/) || [''])[0];
const want = ['sxd_init', 'sxd_refusals', 'sxd_batch', 'sxd_kernel', 'sxd_coh', 'sxd_pctl'];
const missing = want.filter((n) => typeof K[n] !== 'function');
const reg = imports.length === 0 && pagesBefore === 1785 && pagesAfter === 1785 && nGrow === 0 && /1785 1785/.test(memLine) && missing.length === 0;
say(`XD1 regime: imports ${imports.length}, memory.grow ${nGrow}, ${memLine.trim()}, memory ${pagesBefore} -> ${pagesAfter} pages (want 1785), exports ${want.length - missing.length}/${want.length}`);
if (!reg) bad.push('regime');
say(bad.length ? `XD1 RED: ${bad.join('; ')}` : 'XD1 GREEN');
process.exit(bad.length ? 1 : 0);
