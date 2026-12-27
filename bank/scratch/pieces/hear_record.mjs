// A law's record of numbers heard on the kept places as a piece: its energy less law 7's, a molecule of the whole box.
//   node hear_record.mjs RECORD.bin "name"      RECORD.bin: the 25,376 bytes of law 7's record of numbers, formed anew
// map5s.mjs's formed() forms a record in the module; doubt.mjs's records() shows how its bytes are taken out.
// The reader then says what the new forming does to the liquid before any walk of it: energy, push kept, the density's move.
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { records, energyOf, laid } from './doubt.mjs';
const S = await import(`${L.K}scripts5s.mjs`);
// the energies of frames under one record, kJ/mol a molecule of the whole box
export function under(rec, frames) {
  if (rec.length !== S.RECORD_BYTES) throw new Error(`a record holds ${S.RECORD_BYTES} bytes; this one holds ${rec.length}`);
  const m = laid(rec, 0); return frames.map((f) => energyOf(m, f));
}
export const law7 = () => records().subarray(0, S.RECORD_BYTES);
if (process.argv[1].endsWith('/hear_record.mjs')) {
  const [file, name = 'a new record'] = process.argv.slice(2), rec = new Uint8Array(readFileSync(file)), slug = `record_${name.replace(/[^a-z0-9]+/gi, '_')}`, t0 = L.cpu();
  const known = new Map(L.heardOf('doubt').map((l) => [`${l.box} ${l.q}`, l.base])), todo = L.boxes().flatMap((b) => L.framesOf(b).map((f, q) => ({ b, q, f })));
  const e = under(rec, todo.map((t) => t.f)), lack = todo.filter((t) => !known.has(`${t.b.name} ${t.q}`)), e7 = under(law7(), lack.map((t) => t.f)); lack.forEach((t, k) => known.set(`${t.b.name} ${t.q}`, e7[k]));
  L.begin(slug); todo.forEach((t, k) => { const base = known.get(`${t.b.name} ${t.q}`); L.hear(slug, { box: t.b.name, q: t.q, base, u: { [name]: e[k] - base } }); });
  const R = await import('./read.mjs'); R.print(R.readPieces([L.heardFile(slug)]));
  console.log(`${todo.length} frames, ${(L.cpu() - t0).toFixed(0)} s of a processor; the piece is the record's energy less law 7's, a molecule of the whole box (heard/${slug}.jsonl)`);
}
