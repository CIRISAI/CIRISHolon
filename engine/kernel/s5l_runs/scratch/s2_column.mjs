// s2_column.mjs, scratch for briefs/LAW.md: the bench's column laid by kernel_s5k.wasm (k_column, by its exports),
// its molecules then given law 1's own shape (O-H, sinh, cosh) about the same oxygens and the same two directions,
// and law 1's pair terms summed on it by the mirror of the pass (lib.mjs passN): the counts that size a step, the
// static energy a molecule side by side, and the mirror's own time under the two laws, read in five processes one
// after another.
// usage: node s2_column.mjs   (writes s2_column.txt beside itself; with --time it prints one process's two times)
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import * as L from './lib.mjs';

const out = [];
const say = (s) => { out.push(s); console.log(s); };
const mod = new WebAssembly.Module(readFileSync(join(L.KERNEL, 'kernel_s5k.wasm')));
const CONST5 = 0x1E60000, R5 = 0x1E90000, KICE5 = 0x49B2000;
const EXP = L.aExp();

function column(nz, side, rise, head) {
  const X = new WebAssembly.Instance(mod, {}).exports, u8 = new Uint8Array(X.memory.buffer), d = new DataView(X.memory.buffer);
  let h = 0xcbf29ce484222325n; for (let i = 0; i < 4096; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[KICE5 + i])) * 0x100000001b3n);
  X.m_boot(); X.k_reset();
  if (X.k_column(nz, side, rise, head, BigInt.asIntN(64, h)) !== 1) throw new Error('k_column refused');
  const n = X.m_n(), R = [];
  for (let s = 0; s < 3 * n; s++) R.push([0, 1, 2].map((k) => d.getFloat64(R5 + 24 * s + 8 * k, true)));
  return { n, R, epot0: X.m_e_pot(), boot: { sinh: d.getFloat64(CONST5, true), cosh: d.getFloat64(CONST5 + 8, true), x6: d.getFloat64(CONST5 + 16, true), x12: d.getFloat64(CONST5 + 24, true) } };
}

// law 1's sites about the same oxygens: b and p from the laid molecule of law 0, then k_column's two lines with law 1's words
function reshape(R, n, T0, T) {
  const o = [];
  for (let m = 0; m < n; m++) {
    const O = R[3 * m], h1 = R[3 * m + 1], h2 = R[3 * m + 2];
    const b = [0, 1, 2].map((k) => ((h1[k] - O[k]) + (h2[k] - O[k])) / (2.0 * T0.doh * T0.cosh));
    const p = [0, 1, 2].map((k) => ((h1[k] - O[k]) - (h2[k] - O[k])) / (2.0 * T0.doh * T0.sinh));
    const hb = T.doh * T.cosh, hp = T.doh * T.sinh;
    o.push(O.slice(), [0, 1, 2].map((k) => (O[k] + (b[k] * hb)) + (p[k] * hp)), [0, 1, 2].map((k) => (O[k] + (b[k] * hb)) - (p[k] * hp)));
  }
  return o;
}

const c0 = column(10, 22.0, 7.62, 30.0);
const [law0, law1] = L.records();
const T0 = L.lay(law0, 0), T1 = L.lay(law1, 0);
const parts = (R, n, side) => {
  const one = (c) => L.passN(L.lay(law1, 125 & ~L.COLS[c]), R, n, side, EXP, false).ep / n;
  return { field: one('field'), woo: one('wall_oo'), woh: one('wall_oh'), whh: one('wall_hh'), cho: one('contact_ho'), chh: one('contact_hh') };
};
// the mirror's own time, the host's exponential in both (a ratio of two readings in Node, not the kernel's cost)
const time = (T, R) => { const t = []; for (let k = 0; k < 7; k++) { const a = performance.now(); L.passN(T, R, c0.n, 22.0, Math.exp, true); t.push(performance.now() - a); } t.sort((a, b) => a - b); return t[3]; };
if (process.argv.includes('--time')) { console.log(time(T0, c0.R), time(T1, reshape(c0.R, c0.n, T0, T1))); process.exit(0); }
say('the column of 10 cells, 1,200 molecules, side 22.0, rise 7.62, head 30 angstrom, laid by k_column of kernel_s5k.wasm');
{
  const p0 = L.passN(T0, c0.R, c0.n, 22.0, EXP, false);
  say(`law 0 (TIP3P, cut 6.0): m_e_pot ${(c0.epot0 / c0.n).toFixed(3)} kJ/mol a molecule, the mirror ${L.bits(p0.ep) === L.bits(c0.epot0) ? 'equal by bits' : 'DIFFERS'}; ${p0.molPairs} molecule pairs inside R_MOL ${(T0.rc + 2 * T0.doh).toFixed(4)}, ${p0.sitePairs} site pairs, ${p0.inside.reduce((a, b) => a + b)} inside the cut`);
  const R1 = reshape(c0.R, c0.n, T0, T1), p1 = L.passN(T1, R1, c0.n, 22.0, EXP, false), q = parts(R1, c0.n, 22.0);
  say(`law 1's pair terms (cut ${T1.rc.toFixed(4)}): ${p1.molPairs} molecule pairs inside R_MOL ${(T1.rc + 2 * T1.doh).toFixed(4)}, ${p1.sitePairs} site pairs, inside the cut ${p1.inside.reduce((a, b) => a + b)} (O-O ${p1.inside[0]}, H-O ${p1.inside[1]}, H-H ${p1.inside[2]}), ${p1.exps} exponentials, ${p1.band} site pairs in the switch's band`);
  say(`  static energy a molecule ${(p1.ep / c0.n).toFixed(3)} kJ/mol: field ${q.field.toFixed(3)}, walls O-O ${q.woo.toFixed(3)} H-O ${q.woh.toFixed(3)} H-H ${q.whh.toFixed(3)}, contacts H-O ${q.cho.toFixed(3)} H-H ${q.chh.toFixed(3)}`);
  const runs = Array.from({ length: 5 }, () => spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--time'], { encoding: 'utf8' }).stdout.trim().split(' ').map(Number));
  const ratios = runs.map(([a, b]) => b / a), mid = [...ratios].sort((a, b) => a - b)[2];
  say(`  the mirror's pass in Node, the host's exponential, each time the median of seven passes, five processes one after another: law 0 ${runs.map((r) => r[0].toFixed(1)).join(' ')} ms, law 1 ${runs.map((r) => r[1].toFixed(1)).join(' ')} ms, law 1 over law 0 ${ratios.map((r) => r.toFixed(2)).join(' ')}, the median ${mid.toFixed(2)}`);
}
say('');
say('the same column at other sides, rise = side sqrt(3)/5: law 1\'s pair terms, static, kJ/mol a molecule');
let best = null;
for (const side of [22.0, 24.0, 26.0, 27.0, 28.0, 28.5, 29.0, 29.5, 30.0, 30.5, 31.0, 32.0, 34.0]) {
  const rise = side * Math.sqrt(3) / 5, col = column(10, side, rise, 30.0), R1 = reshape(col.R, col.n, T0, T1), p1 = L.passN(T1, R1, col.n, side, EXP, false);
  const e = p1.ep / col.n;
  if (!best || e < best.e) best = { side, rise, e };
  say(`  side ${side.toFixed(1)} rise ${rise.toFixed(3)}: ${e.toFixed(3)}; ${p1.inside.reduce((a, b) => a + b)} site pairs inside the cut, ${p1.exps} exponentials; ${(col.n / (side * side * 10 * rise)).toFixed(4)} molecules a cubic angstrom`);
}
say(`lowest of those: ${best.e.toFixed(3)} kJ/mol a molecule at side ${best.side} angstrom, rise ${best.rise.toFixed(3)}`);
writeFileSync(join(L.here, 's2_column.txt'), out.join('\n') + '\n');
