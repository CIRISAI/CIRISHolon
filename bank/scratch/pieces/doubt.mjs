// The forming's own doubt: law 7 formed again without one fold of its rows, ten times, and each heard on the kept places.
//   node doubt.mjs [--only N]      forms what doubt_records.bin does not hold, then hears every box that heard/doubt.jsonl does not hold
// A unit is a row alone or a twin; its fold is its place in the file's order, from 0, less the tens in it (FINE.md B10).
// Three kinds of leaving out: a fold of the pairs and of the triples at once, of the pairs alone, of the triples alone: 30 laws and law 7.
// A line of heard/doubt.jsonl: { box, q, base: law 7's energy, u: { 'both 0': E_without - E_law7, ... } }, kJ/mol a molecule of the whole box.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as L from './lib.mjs';
const G = await import(`${L.K}grow5s.mjs`), S = await import(`${L.K}scripts5s.mjs`), M = await import(`${L.K}map5s.mjs`), { H } = await import(`${L.K}scripts5k.mjs`);
const mod = new WebAssembly.Module(readFileSync(`${L.K}kernel_s5s.wasm`)), REC = `${L.HERE}doubt_records.bin`, FOLDS = 10;
export const NAMES = ['law 7', ...['both', 'pairs', 'thirds'].flatMap((w) => Array.from({ length: FOLDS }, (_, k) => `${w} ${k}`))];
// the folds of a kind's rows: fold[i] of row i
export function foldsOf(file, which) {
  const fold = new Int32Array(file.counts[which]); let unit = -1, twins = 0;
  for (let i = 0; i < fold.length; i++) { const p = M.rowOf(file, which, i); if (p.flag !== 2) unit++; if (p.flag === 1) twins++; fold[i] = unit % FOLDS; }
  return { fold, units: unit + 1, twins };
}
export function records(say = console.log) {
  if (existsSync(REC)) return new Uint8Array(readFileSync(REC));
  const file = M.readRows(), f = { pairs: foldsOf(file, 'pairs'), thirds: foldsOf(file, 'thirds') }, out = new Uint8Array(NAMES.length * S.RECORD_BYTES);
  say(`${file.counts.pairs} pairs in ${f.pairs.units} units (${f.pairs.twins} twins), ${file.counts.thirds} triples in ${f.thirds.units} units (${f.thirds.twins} twins)`);
  NAMES.forEach((name, v) => {
    const [w, k] = name.split(' '), m = S.fresh(mod), t0 = L.cpu(); m.X.m_boot(); m.X.k_reset();
    const was = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), keep = (which) => (v > 0 && (w === 'both' || w === which) ? Array.from(f[which].fold.keys()).filter((i) => f[which].fold[i] !== Number(k)) : null);
    const rows = {}; for (const which of ['pairs', 'thirds']) { const r = keep(which); if (r) rows[which] = r; }
    M.formed(m, file, { rows });
    const now = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), apart = now.reduce((s, x, i) => s + (x !== was[i] ? 1 : 0), 0);
    out.set(now, v * S.RECORD_BYTES);
    say(`${name}: ${rows.pairs ? rows.pairs.length : file.counts.pairs} pairs, ${rows.thirds ? rows.thirds.length : file.counts.thirds} triples; ${apart} bytes of the record apart from the module's; ${(L.cpu() - t0).toFixed(1)} s`);
    if (v === 0 && apart !== 0) throw new Error('the whole file does not form the module\'s record');
  });
  writeFileSync(REC, out); return out;
}
// the energy of a frame under the record that stands in m, kJ/mol a molecule
export function energyOf(m, f) {
  const n = f.r.length / 9;
  m.d.setFloat64(H.floor5, f.walls[0], true); m.d.setFloat64(H.ceil5, f.walls[1], true);
  for (let i = 0; i < 9 * n; i++) m.d.setFloat64(S.R5 + (8 * i), f.r[i], true);
  return G.passAt(m).X.m_e_pot() / n;
}
export function laid(rec, v) {
  const m = G.start(mod, 7); m.u8.set(rec.subarray(v * S.RECORD_BYTES, (v + 1) * S.RECORD_BYTES), S.SNUM5); G.lay(m, 7); G.column(m, 5, 22.9, 0.33 * 22.9); return m;
}
if (process.argv[1].endsWith('/doubt.mjs')) {
  const rec = records(), done = new Set(L.heardOf('doubt').map((l) => l.box)), only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : Infinity;
  const todo = L.boxes().filter((b) => !done.has(b.name)).map((b) => ({ b, fs: L.framesOf(b).filter((_, q) => q < only) })), t0 = L.cpu();
  const E = NAMES.map(() => []);
  NAMES.forEach((name, v) => { const m = laid(rec, v); for (const { fs } of todo) for (const f of fs) E[v].push(energyOf(m, f)); if (v % 5 === 0) console.log(`${name} heard on ${E[v].length} frames, ${(L.cpu() - t0).toFixed(0)} s`); });
  let a = 0, worst = 0;
  for (const { b, fs } of todo) fs.forEach((f, q) => { const u = {}; NAMES.forEach((nm, v) => { if (v) u[nm] = E[v][a] - E[0][a]; }); worst = Math.max(worst, Math.abs(E[0][a] - f.e)); L.hear('doubt', { box: b.name, q, base: E[0][a], u }); a++; });
  console.log(`${a} frames of ${todo.length} boxes heard under ${NAMES.length} laws, ${(L.cpu() - t0).toFixed(0)} s; law 7's energy of a frame is the walk's own within ${worst.toExponential(1)} kJ/mol`);
}
