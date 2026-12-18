// SPEC_S1X XG1 (bits): every pin of section 6 (pinsx.json, written by holon-kernel-ref's pinx.rs in kernel mode) from the kernel equals
// the referee's; and XG4's regime lines (no import, memory 1785 1785 before and after, the tier's exports present).
// usage: node gatex.mjs [kernel.wasm] [pinsx.json]      exit 0 green, 1 red; one line per check.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] || join(here, 'kernel.wasm');
const pinsPath = process.argv[3] || join(here, 'pinsx.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const imports = WebAssembly.Module.imports(mod);
const inst = new WebAssembly.Instance(mod, {});
const K = inst.exports;
const mem = K.memory;
const pagesBefore = mem.buffer.byteLength / 65536;
const HEADX = 0x1F30000, LAMS = HEADX + 0x1000, MIO = HEADX + 0x10000;
const dv = () => new DataView(mem.buffer);
const bits = (s) => BigInt('0x' + s);
const f64of = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, bits(s), true); return d.getFloat64(0, true); };
const parse = (str) => (str === '' ? [] : str.split(' '));
const isNaNbits = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
const canon = (b) => (isNaNbits(b) ? 0x7ff8000000000000n : b);
const fnvBits = (list) => {
  let h = 0xcbf29ce484222325n;
  for (const b0 of list) {
    let b = canon(b0);
    for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; }
  }
  return h;
};
const bad = [];
const say = (s) => console.log(s);
// a NaN result is outside every bit comparison (SPEC_S1X section 10): NaN against NaN is equal
const same = (a, b) => a === b || (isNaNbits(a) && isNaNbits(b));
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };

// ---- trig
{
  const xs = parse(pins.trig.acos_xs);
  const outA = xs.map((s) => f64bits(K.sx_acos(f64of(s))));
  const yx = parse(pins.trig.atan2_yx);
  const outT = [];
  for (let i = 0; i < yx.length; i += 2) outT.push(f64bits(K.sx_atan2(f64of(yx[i]), f64of(yx[i + 1]))));
  const okA = fnvBits(outA).toString(16) === pins.trig.acos_digest;
  const okT = fnvBits(outT).toString(16) === pins.trig.atan2_digest;
  let sp = 0, spBad = [];
  for (const [x, o] of pins.trig.acos_special) { sp++; const b = f64bits(K.sx_acos(f64of(x))); if (!same(b, bits(o))) spBad.push(`acos(${x}) ${b.toString(16)} want ${o}`); }
  for (const [y, x, o] of pins.trig.atan2_special) { sp++; const b = f64bits(K.sx_atan2(f64of(y), f64of(x))); if (!same(b, bits(o))) spBad.push(`atan2(${y},${x}) ${b.toString(16)} want ${o}`); }
  const ok = okA && okT && spBad.length === 0;
  say(`XG1 trig: acos digest ${okA ? 'equal' : 'DIFFERS'} (4096), atan2 digest ${okT ? 'equal' : 'DIFFERS'} (4096), ${sp - spBad.length}/${sp} specials equal${spBad.length ? ': ' + spBad.slice(0, 3).join('; ') : ''}`);
  if (!ok) bad.push('trig');
}

// ---- the record scripts
function runBatch(f, recs) {
  const d = dv();
  recs.forEach((r, i) => { parse(r).forEach((s, j) => d.setBigUint64(MIO + 512 * i + 8 * j, bits(s), true)); });
  let ret;
  try { ret = K.sxm_batch(f, recs.length); } catch (e) { return { trap: String(e) }; }
  const d2 = dv();
  const outs = recs.map((_, i) => Array.from({ length: 48 }, (_, j) => d2.getBigUint64(MIO + 512 * i + 128 + 8 * j, true)));
  return { ret, outs, refused_records: d2.getInt32(HEADX + 8, true) };
}
function setLams(str) {
  const d = dv(); parse(str).forEach((s, i) => d.setBigUint64(LAMS + 8 * i, bits(s), true));
}
K.sx_init();
for (const s of pins.scripts) {
  setLams(s.lams);
  const lr = K.sxm_lams(parse(s.lams).length);
  if (lr !== s.lams_ret) { bad.push(`${s.name} lams`); say(`XG1 ${s.name}: sxm_lams returned ${lr}, want ${s.lams_ret}`); }
  for (const b of s.batches) {
    const r = runBatch(b.f, b.recs);
    if (r.trap) { bad.push(`${s.name} fn ${b.f} trap`); say(`XG1 ${s.name} fn ${b.f}: TRAP ${r.trap}`); continue; }
    const dg = fnvBits(r.outs.flat()).toString(16);
    let firstBad = null, nbad = 0;
    b.outs.forEach((o, i) => { const want = parse(o).map(bits); const k = want.findIndex((w, j) => !same(w, r.outs[i][j])); if (k >= 0) { nbad++; if (!firstBad) firstBad = `record ${i} O${k} kernel ${r.outs[i][k].toString(16)} referee ${want[k].toString(16)}`; } });
    const ok = dg === b.digest && nbad === 0 && r.ret === b.ret && r.refused_records === b.refused_records;
    say(`XG1 ${s.name} fn ${b.f}: ${b.recs.length} records, digest ${dg === b.digest ? 'equal' : 'DIFFERS'}, ${b.outs.length - nbad}/${b.outs.length} pinned records equal, ret ${r.ret}/${b.ret}, refused ${r.refused_records}/${b.refused_records}${firstBad ? ' (first: ' + firstBad + ')' : ''}`);
    if (!ok) bad.push(`${s.name} fn ${b.f}`);
  }
}

// ---- refuse
{
  K.sx_init();
  let n = 0, nb = 0, first = null;
  for (const c of pins.refuse) {
    n++;
    let ok = true; let got;
    if (c.op === 'lams') {
      setLams(c.set);
      got = K.sxm_lams(c.n);
      ok = got === c.ret && K.sx_refusals() === c.refusals;
    } else {
      const recs = c.recs || [];
      if (!c.recs) {
        let trap = null;
        try { got = K.sxm_batch(c.f, c.n); } catch (e) { trap = String(e); }
        ok = !trap && got === c.ret && K.sx_refusals() === c.refusals;
      } else {
        const r = runBatch(c.f, recs);
        if (r.trap) ok = false;
        else {
          got = r.ret;
          ok = r.ret === c.ret && K.sx_refusals() === c.refusals && r.refused_records === c.refused_records &&
            c.outs.every((o, i) => parse(o).map(bits).every((w, j) => same(w, r.outs[i][j])));
          if (!ok && !first) first = `fn ${c.f}: ret ${r.ret}/${c.ret} refused ${r.refused_records}/${c.refused_records} O47s ${r.outs.map((o) => o[47].toString(16)).join(',')}`;
        }
      }
    }
    if (!ok) { nb++; if (!first) first = JSON.stringify({ op: c.op, f: c.f, n: c.n, got, want: c.ret }); }
  }
  say(`XG1 refuse: ${n - nb}/${n} calls as pinned${first ? ' (first: ' + first + ')' : ''}`);
  if (nb) bad.push('refuse');
}

// ---- XG4's regime lines for this tier
const pagesAfter = mem.buffer.byteLength / 65536;
const printed = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const nGrow = (printed.match(/memory\.grow/g) || []).length;
const memLine = (printed.match(/\(memory \(;0;\)[^\n]*/) || [''])[0];
const reg = imports.length === 0 && pagesBefore === 1785 && pagesAfter === 1785 && nGrow === 0 && /1785 1785/.test(memLine);
say(`XG4 regime (this tier): imports ${imports.length}, memory.grow ${nGrow}, ${memLine.trim()}, memory ${pagesBefore} -> ${pagesAfter} pages (want 1785)`);
if (!reg) bad.push('regime');
say(bad.length ? `XG1 RED: ${bad.join('; ')}` : 'XG1 GREEN');
process.exit(bad.length ? 1 : 0);
