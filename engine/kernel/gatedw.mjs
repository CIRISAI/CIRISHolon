// SPEC_S1X amendment 9, XW1 (bits): every pin of lane D-W (pinsdw.json, written by holon-kernel-ref's pindw.rs from the referee) from
// the kernel equals the referee's: per run the digest of every A_f, the moments where pinned, the drawn sites of A_F and A_(F+1),
// mom_next where pinned; the contract's refusals (section 5); and the regime (no import, memory 5788 5788, the lane's exports).
// usage: node gatedw.mjs [kernel_dw.wasm] [pinsdw.json]      exit 0 green, 1 red; one line per check, every red row printed.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] || join(here, 'kernel_dw.wasm');
const pins = JSON.parse(readFileSync(process.argv[3] || join(here, 'pinsdw.json'), 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const imports = WebAssembly.Module.imports(mod);
if (imports.length) {
  console.log(`XW1 regime: imports ${imports.length} (${imports.map((i) => i.module + '.' + i.name).join(', ')}), want 0`);
  console.log('XW1 RED: regime');
  process.exit(1);
}
const K = new WebAssembly.Instance(mod, {}).exports;
const pagesBefore = K.memory.buffer.byteLength / 65536;
const HEADDW = 0x6F90000, OUT = HEADDW + 0x2180, OUTM = HEADDW + 0xC0;
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const fOf = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + s), true); return d.getFloat64(0, true); };
const hx = (b) => b.toString(16).padStart(16, '0');
const words = (addr, n) => { const dv = new DataView(K.memory.buffer); return Array.from({ length: n }, (_, i) => hx(dv.getBigUint64(addr + 8 * i, true))); };
const bad = [];
const say = (s) => console.log(s);

for (const run of pins.runs) {
  const red = [];
  K.sxdw_init();
  if (K.sxdw_table(run.t) !== 1 || K.sxdw_r0(run.r0) !== 1 || K.sxdw_pad(run.pad) !== 1) red.push('settings refused');
  run.mults.forEach((m, i) => { if (i < 8 && K.sxdw_mult(i + 1, m) !== 1) red.push(`mult ${i + 1} refused`); });
  let nd = 0, nm = 0;
  for (const b of run.builds) {
    if (K.sxdw_build(b.f) !== 1) { red.push(`build ${b.f} refused`); continue; }
    const dg = hx(BigInt.asUintN(64, K.sxdw_digest(b.f)));
    nd++;
    if (dg !== b.digest) red.push(`A_${b.f} digest ${dg} want ${b.digest}`);
    if (b.mom) {
      nm++;
      const r = K.sxdw_mom(b.f, 0, countOf(run, b.f), fOf(b.mom.ydiv), fOf(b.mom.l), b.mom.reach);
      const got = words(OUTM, 6);
      if (r !== 1 || got.join() !== b.mom.out.join()) red.push(`A_${b.f} moments ${got.join(',')} want ${b.mom.out.join(',')}`);
    }
  }
  // sites of A_F and A_(F+1) from the last build (F = fmax)
  let ns = 0, sbad = 0;
  for (const [f, k, ...out] of run.sites) {
    const r = K.sxdw_site(f, k);
    const got = words(OUT, 8);
    ns++;
    if (r !== 1 || got.join() !== out.join()) { sbad++; if (sbad <= 5) red.push(`site f ${f} k ${k}: ${got.join(',')} want ${out.join(',')}`); }
  }
  if (run.mom_next) {
    const m = run.mom_next;
    const r = K.sxdw_mom_next(m.lo, m.n, fOf(m.ydiv), fOf(m.l), m.reach);
    const got = words(OUTM, 6);
    if (r !== 1 || got.join() !== m.out.join()) red.push(`mom_next ${got.join(',')} want ${m.out.join(',')}`);
  }
  say(`XW1 ${run.name}: ${nd} digests, ${nm} moment sets, ${ns} sites (${sbad} differ)${run.mom_next ? ', mom_next' : ''}: ${red.length ? 'RED' : 'equal'}`);
  for (const r of red) say(`  red row: ${run.name}: ${r}`);
  if (red.length) bad.push(run.name);
}
function countOf(run, f) {
  const h = run.mults.slice(0, f).reduce((a, b) => a + b, 0) + run.pad;
  const s = 2 * h + 1;
  return s * s * s;
}
// ---- the contract's refusals (section 5): each returns its refusal value and adds one to sxdw_refusals
{
  K.sxdw_init();
  const cases = [
    ['mult i 0', () => K.sxdw_mult(0, 1), 0], ['mult i 9', () => K.sxdw_mult(9, 1), 0], ['mult m 0', () => K.sxdw_mult(1, 0), 0],
    ['mult m 2^20 + 1', () => K.sxdw_mult(1, 0x100001), 0], ['r0 3', () => K.sxdw_r0(3), 0], ['pad 2', () => K.sxdw_pad(2), 0],
    ['table 3', () => K.sxdw_table(3), 0], ['build with no multipliers', () => K.sxdw_build(2), 0], ['build F 9', () => K.sxdw_build(9), 0],
    ['site before a build', () => K.sxdw_site(2, 0), 0], ['mom before a build', () => K.sxdw_mom(1, 0, 1, 2, 3, 0), 0],
    ['digest before a build', () => K.sxdw_digest(1), 0n],
  ];
  let nb = 0, first = null;
  cases.forEach(([name, call, want], i) => {
    let got; try { got = call(); } catch (e) { got = 'TRAP ' + e; }
    const ok = got === want && K.sxdw_refusals() === i + 1;
    if (!ok) { nb++; if (!first) first = `${name}: ${got} want ${want}, refusals ${K.sxdw_refusals()}`; }
  });
  // after a build: a site outside the cube, f out of set, the overflowing build, a bad divisor
  for (let i = 1; i <= 8; i++) K.sxdw_mult(i, 1 << (i - 1));
  K.sxdw_build(3);
  const base = K.sxdw_refusals();
  const late = [['site past the cube', () => K.sxdw_site(3, 1 << 30), 0], ['site f 5', () => K.sxdw_site(5, 0), 0],
    ['mom f 1 (F = 3)', () => K.sxdw_mom(1, 0, 1, 2, 3, 0), 0], ['mom ydiv 0', () => K.sxdw_mom(3, 0, 1, 0, 3, 0), 0],
    ['mom l 0.5', () => K.sxdw_mom(3, 0, 1, 2, 0.5, 0), 0], ['build F 7 (overflow)', () => K.sxdw_build(7), 0]];
  late.forEach(([name, call, want], i) => {
    let got; try { got = call(); } catch (e) { got = 'TRAP ' + e; }
    const ok = got === want && K.sxdw_refusals() === base + i + 1;
    if (!ok) { nb++; if (!first) first = `${name}: ${got} want ${want}, refusals ${K.sxdw_refusals()}`; }
  });
  say(`XW1 refuse: ${cases.length + late.length - nb}/${cases.length + late.length} refused as the contract says${first ? ' (first: ' + first + ')' : ''}`);
  if (nb) bad.push('refuse');
}
const pagesAfter = K.memory.buffer.byteLength / 65536;
const want = ['sxdw_init', 'sxdw_refusals', 'sxdw_mult', 'sxdw_r0', 'sxdw_pad', 'sxdw_table', 'sxdw_build', 'sxdw_site', 'sxdw_mom', 'sxdw_mom_next', 'sxdw_digest'];
const missing = want.filter((n) => typeof K[n] !== 'function');
const printed = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const nGrow = (printed.match(/memory\.grow/g) || []).length;
const memLine = (printed.match(/\(memory \(;0;\)[^\n]*/) || [''])[0];
const reg = imports.length === 0 && pagesBefore === 5788 && pagesAfter === 5788 && nGrow === 0 && /5788 5788/.test(memLine) && missing.length === 0;
say(`XW1 regime: imports ${imports.length}, memory.grow ${nGrow}, ${memLine.trim()}, memory ${pagesBefore} -> ${pagesAfter} pages (want 5788), exports ${want.length - missing.length}/${want.length}`);
if (!reg) bad.push('regime');
say(bad.length ? `XW1 RED: ${bad.join('; ')}` : 'XW1 GREEN');
process.exit(bad.length ? 1 : 0);
