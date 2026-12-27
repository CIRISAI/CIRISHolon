// S4r's forming in an instance at a rest of the lone water (on trial, outside the tree): the record as kernel_s4r.wasm
// forms it of s4r_runs/rows4r.bin, with the rest that stands or a moved one. No file of the tree is written.
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/';
export const R = await import(`${K}scripts4r.mjs`);
const wasm = new WebAssembly.Module(readFileSync(`${K}kernel_s4r.wasm`));
export const rows4r = R.readRows();
// the module as it is built, its record laid by its own text
export function standing() {
  const m = R.FRESH(wasm);
  m.X.m_boot(); m.X.k_reset();
  return m;
}
// a fresh instance whose record is formed again with the lone water's rest moved by `move`: bohr, bohr, radians
export function formedAt(move = [0, 0, 0]) {
  const m = standing(), rest = rows4r.json.water.rest.map((x, k) => x + move[k]);
  const rows = { ...rows4r, json: { ...rows4r.json, water: { ...rows4r.json.water, rest } } };
  const got = R.formed(m, rows);
  return { m, rest, ...got };
}
export const sealOf = (m) => R.hexOf(R.recordOf(m).digest);
// the numbers of a kind as they stand in a record
export const kindOf = (m, kind) => { const [from, n] = R.numbersOf(kind), rec = R.recordOf(m);
  return Array.from({ length: n }, (_, i) => rec.word(from + i)); };
