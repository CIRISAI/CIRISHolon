// h5host_check.mjs -- the host build of the translated HAND-5 kernel (h5host) on pins_hand5.json: every set and the
// plant set, bit for bit, and the memory survey (the highest byte touched on pages 499 and 500 over all of them).
// Not a certified tier: it checks the translation before the device does. usage: node h5host_check.mjs <h5host> <rundir>
import { readFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeItems, readOuts, pinSets, plantSets, compare } from './h5items.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const [bin, dir] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const pins = JSON.parse(readFileSync(join(here, '..', 'pins_hand5.json'), 'utf8'));
let ok = true, m499 = 0, m500 = 0;
const run = (tag, rows) => {
  writeItems(join(dir, tag + '.in'), rows);
  const r = spawnSync(bin, [join(dir, tag + '.in'), join(dir, tag + '.out')]);
  if (r.status !== 0) throw new Error(`${tag}: ${r.status} ${r.stderr}`);
  const j = JSON.parse(r.stdout.toString().trim());
  m499 = Math.max(m499, Number(j.max499)); m500 = Math.max(m500, Number(j.max500));
  return readOuts(join(dir, tag + '.out'), rows.length);
};
for (const [tag, rows] of Object.entries(pinSets(pins))) {
  const c = compare(rows, run(tag, rows));
  if (c.diff) ok = false;
  console.log(`H5HOST ${tag.padEnd(8)} ${c.diff ? 'FAIL' : 'PASS'} ${rows.length} items, ${c.diff} differ${c.first ? ' first ' + JSON.stringify(c.first) : ''}`);
}
for (const p of plantSets(pins)) {
  const outs = run('plant_' + p.name, p.rows);
  const c = compare(p.rows, outs);
  const dB = p.rows.filter((r, i) => outs[i].re !== r.other.re || outs[i].im !== r.other.im).length;
  const caught = p.name === 'REV' ? c.diff === 0 : c.diff === 0 && dB > 0;
  if (!caught) ok = false;
  console.log(`H5HOST ${p.name.padEnd(8)} ${caught ? (p.name === 'REV' ? 'EQUAL' : 'CAUGHT') : 'FAIL'} diff_vs_planted_ref=${c.diff} diff_vs_${p.name === 'P-W10' ? 'rev' : 'unplanted'}=${dB}`);
}
console.log(`H5HOST survey: page 499 touched below 0x${m499.toString(16)}, page 500 below 0x${m500.toString(16)}`);
console.log(`H5HOST ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
