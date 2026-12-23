// The packed sheet (engine/kernel/sheet5.bin) written as the JSON the checks of this folder take.
//   node unpack5.mjs <sheet5.bin> <out.json>
// The JSON holds the bin's numbers and nothing else: `phases` (the names of the eight phase numbers), `nodes` (volume
// m3/kg, energy J/kg, temperature K, pressure Pa), `els` (k the kind, n the four nodes, a, b, c the phases), `triples`
// (the temperature and pressure of each three-phase element, by name) and `rows` (the nodes' temperatures in rising
// order). The neighbours in the bin are not carried: phases_model.mjs forms them again when it packs the JSON, and
// unpack() checks that the bytes it then makes are the bin's.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { pack } from './phases_model.mjs';
// a triple point's name, from the set of its three phase numbers
const NAMES = { '0,1,2': 'Ih-L-V', '1,3,4': 'V-VI-L', '1,4,5': 'VI-VII-L', '3,4,6': 'II-V-VI', '2,6,7': 'Ih-II-III', '3,6,7': 'II-III-V', '1,2,7': 'Ih-III-L', '1,3,7': 'III-V-L' };
export function unpack(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  if (String.fromCharCode(...bytes.subarray(0, 8)) !== 'HSHEET05') throw new Error('not a sheet');
  const nn = dv.getUint32(8, true), ne = dv.getUint32(12, true); if (bytes.length !== 16 + 32 * nn + 36 * ne) throw new Error('the length is not the counts\'');
  const nodes = [], els = [], E0 = 16 + 32 * nn;
  for (let i = 0; i < nn; i++) { const o = 16 + 32 * i; nodes.push([dv.getFloat64(o, true), dv.getFloat64(o + 8, true), dv.getFloat64(o + 16, true), dv.getFloat64(o + 24, true)]); }
  for (let e = 0; e < ne; e++) { const o = E0 + 36 * e; els.push({ k: dv.getUint8(o + 16), n: [0, 1, 2, 3].map((j) => dv.getInt32(o + 4 * j, true)), a: dv.getInt8(o + 17), b: dv.getInt8(o + 18), c: dv.getInt8(o + 19) }); }
  const phases = ['vapour', 'liquid', 'ice Ih', 'ice V', 'ice VI', 'ice VII', 'ice II', 'ice III'], triples = {};
  for (const e of els) if (e.k === 2) { const key = [e.a, e.b, e.c].sort((x, y) => x - y).join(','), name = NAMES[key]; if (!name) throw new Error('a triple of phases with no name: ' + key); triples[name] = [nodes[e.n[0]][2], nodes[e.n[0]][3]]; }
  const rows = [...new Set(nodes.map((n) => n[2]))].sort((x, y) => x - y), S = { phases, nodes, els, triples, rows };
  const again = pack(S); let same = again.length === bytes.length; for (let i = 0; same && i < bytes.length; i++) if (again[i] !== bytes[i]) same = false;
  if (!same) throw new Error('the JSON packed again is not the bin');
  return S;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [src, out] = process.argv.slice(2); if (!src || !out) { console.error('node unpack5.mjs <sheet5.bin> <out.json>'); process.exit(2); }
  const S = unpack(new Uint8Array(readFileSync(src))); writeFileSync(out, JSON.stringify(S));
  console.log(`${out.split('/').pop()}: ${S.nodes.length} nodes, ${S.els.length} elements, ${Object.keys(S.triples).length} triple points, ${S.rows.length} rows; packed again it is the bin, byte for byte`);
}
