// The planted faults of the line of machine 9 (briefs/ICE.md, part 5): each is one edit of the host's text that
// matches exactly once, written beside the host as a file of its own and read by the whole check.
// usage: node plants.mjs      a line a fault: the tests it turns red; a fault that none catches is a missing test
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), text = readFileSync(join(here, 'ice9.mjs'), 'utf8');
const PLANTS = [
  ['the step with the other sign', 'export const stepOf = (said) => said[0];',
    'export const stepOf = (said) => -said[0];'],
  ['the limit as solved in place of the pair\'s functions', 'export const limitOf = (said) => said[1];',
    'export const limitOf = (said) => said[2];'],
  ['a triple\'s third in the narrower space alone', 'export const thirdOf = (said) => said[1];',
    'export const thirdOf = (said) => said[2];'],
  ['a strain of every nucleus about the first oxygen',
    'out[(9 * w) + k] = x[(9 * w) + k] + move[k % 3];',
    'out[(9 * w) + k] = x[k % 3] + (f * (x[(9 * w) + k] - x[k % 3]));'],
  ['the classes of both and none changed over', "['none', 'one', 'both'][Number(a.gives) + Number(b.gives)]",
    "['both', 'one', 'none'][Number(a.gives) + Number(b.gives)]"],
  ['a bond\'s giver read as its taker', 'near[i].push({ q, by, gives });', 'near[i].push({ q, by, gives: takes });'],
  ['a second neighbour without the step of the water between', 'const by = k.by.map((x, a) => x + j.by[a]), key',
    'const by = k.by.slice(), key'],
  ['a second neighbour taken where a bond stands', '    if (!own.has(key) && !seen.has(key)) seen.set(key',
    '    if (!seen.has(key)) seen.set(key'],
  ['the law\'s reading left in hartree', 'export const lawOf = (e) => KJ * e;', 'export const lawOf = (e) => e;'],
  ['a free end among the middle molecules', 'return all.filter((i) => i >= 120 && i < 120 * (cells - 1));',
    'return all.filter((i) => i < 120 * (cells - 1));'],
];
let caught = 0;
for (const [k, [name, from, to]] of PLANTS.entries()) {
  if (text.split(from).length !== 2) { console.log(`plant ${k + 1}, ${name}: the edit matches ${text.split(from).length - 1} times`); continue; }
  const file = join(here, `planted_${k + 1}.mjs`);
  writeFileSync(file, text.replace(from, to));
  let out = '';
  try { out = execFileSync(process.execPath, [join(here, 'check.mjs'), '--host', file]).toString(); } catch (e) {
    out = `${e.stdout ?? ''}`;
  }
  rmSync(file);
  const red = out.split('\n').filter((l) => /: RED/.test(l)).map((l) => l.slice(0, 2));
  if (red.length || !/ice checks: \d/.test(out)) caught++;
  console.log(`plant ${k + 1}, ${name}: ${red.length ? `caught by ${red.join(', ')}` : /ice checks: \d/.test(out)
    ? 'NOT CAUGHT' : 'caught, the check ends with no count'}`);
}
console.log(`ice plants: ${caught}/${PLANTS.length} caught`);
process.exit(caught === PLANTS.length ? 0 : 1);
