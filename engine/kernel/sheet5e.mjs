// A law's sheet beside the places it was read at (briefs/KEPT.md, part 8). The spans, boxes and slabs of places5e.json
// were chosen where law 7's water has its critical point. Under another law they may stand where they serve no more:
// this host says which, by the sheet's own numbers, and prints the sheet's numbers. No number is read from water.
// usage: node sheet5e.mjs DIR     (from engine/kernel; DIR a law's folder with out/sheet5v.json and out/sheet5v.bin)
// Told, one line each, and the exit is 0, for a sheet is formed all the same:
//   a slab at 0.95 of the critical temperature or over, where its steam and its liquid are hardly two;
//   a box whose density lies, at its temperature, between the sheet's own steam and liquid by more than a tenth of
//   the way on both sides: it may have stood in two phases;
//   the ice's temperatures at or over the sheet's melting, which the readings leave out, and fewer than two under it.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Water } from './cube5.mjs';
import { SHEET, folderOf } from './pass5e.mjs';

const dir = resolve(process.argv[2] ?? join(SHEET, 'pass')), out = join(dir, 'out'), fx = (x, k = 1) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
const told = [], own = JSON.parse(readFileSync(join(out, 'sheet5v.json'), 'utf8')), P = JSON.parse(readFileSync(join(SHEET, 'places5e.json'), 'utf8'));
// the page asks for the liquid's density at 300 K, which the builder gives where the fluid takes its wider form. A real
// pass without it ends here, and finish.sh asks the builder for that form. A trial's loose readings hold no wider form:
// there the number is read off the sheet, with the error of the liquid at the triple point, and it is told
const AT300 = 'liquid at 300 K and 1 atm: density';
if (!Number.isFinite(own.numbers[AT300]?.value)) {
  if ((folderOf(dir)?.scale ?? 1) === 1) { console.log(`sheet5e: the sheet has no ${AT300}`); process.exit(3); }
  own.numbers[AT300] = { value: Water.of('own', out).at(300.0, 101325.0).rho / 1000, error: own.numbers['liquid at the triple point'].error, unit: 'g/cm3', draws: 0 };
  // the builder's text is kept as it stands but for this entry, put before the others
  const file = join(out, 'sheet5v.json'), text = readFileSync(file, 'utf8'), head = /"numbers":\s*\{/;
  if (!head.test(text)) throw new Error(`${file} has no numbers`);
  writeFileSync(file, text.replace(head, (m) => `${m}\n"${AT300}": ${JSON.stringify(own.numbers[AT300])},`));
  told.push(`a trial's fluid is the narrow form: its ${AT300}, ${fx(own.numbers[AT300].value, 4)} g/cm3, is read off the sheet`);
}
// the second virial handed is the own widths' of the unit B: the classical one, handed with a spread pass, ends this host
const R = JSON.parse(readFileSync(join(out, 'readings.json'), 'utf8')), drawn = JSON.parse(readFileSync(join(dir, 'B.json'), 'utf8')).rows;
for (const q of R.B) if (q.B[0] !== drawn.find((r) => r.T === q.T)?.B[0]) { console.log(`sheet5e: the second virial at ${q.T} K is not the own widths' of the unit B`); process.exit(1); }
const num = (k) => own.numbers[k]?.value;
for (const k of ['ice melts at 1 atm', 'the liquid boils at 1 atm', 'critical temperature', 'critical pressure', 'critical density', 'heat of melting']) {
  const q = own.numbers[k];
  if (q) console.log(`${k}: ${fx(q.value, 3)} ± ${fx(q.error, 3)} ${q.unit}`);
}
const Tc = num('critical temperature'), melts = num('ice melts at 1 atm'), w = Water.of('own', out);
for (const T of P.slabs) if (T >= 0.95 * Tc) told.push(`the slab at ${T} K stands at ${fx(T / Tc, 3)} of the critical temperature`);
// steam and liquid at T: the push at which the sheet's lens stands at T, and the density a little under and over it
function two(T) {
  let [lo, hi] = [1e2, num('critical pressure') * 1e6];
  for (let i = 0; i < 80; i++) { const p = Math.sqrt(lo * hi), at = w.steams(p).T; if (!Number.isFinite(at) || at > T) hi = p; else lo = p; }
  return [w.at(T, lo * 0.999)?.rho, w.at(T, hi * 1.001)?.rho].map((x) => x / 1000);
}
for (const [key, [, , , temps]] of Object.entries(P.places)) for (const T of temps) {
  if (T >= Tc) continue;
  const [g, l] = two(T), part = (Number(key) - g) / (l - g);
  if (part > 0.1 && part < 0.9) told.push(`the box at ${key} g/cm3 and ${T} K lies between the sheet's own steam, ${fx(g, 3)}, and liquid, ${fx(l, 3)}`);
}
const ices = [200, 220, 240, 260].filter((T) => T < melts);
if (ices.length < 4) told.push(`the ice's energies at ${ices.length} of 4 temperatures stand under its melting`);
told.forEach((t) => console.log(`told: ${t}`));
if (!told.length) console.log('every box, slab and ice of places5e.json stands where the sheet asks it');
