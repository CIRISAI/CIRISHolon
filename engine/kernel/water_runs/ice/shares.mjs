// The list's left units laid into shares that no two machines overlap in (shares/README.md).
// usage: node shares.mjs lay N [--running FILE]   shares/share_0.list to share_(N-1).list, a line a unit: ID TIER
//        node shares.mjs stand                    how many of each share's units stand
// A tier's units are dealt round robin in the list's own order, so each share holds every tier, every kind of place
// and its part of the turning's blocks; a share keeps the list's order.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), key = (j) => `${j.id} ${j.tier}`;
const list = () => I.listOf(json(join(here, 'places.json')).places, json(join(here, 'spring.json')).places);
const stood = () => new Set(I.linesOf().filter((l) => l.why === 0).map(key));
if (argv[0] === 'lay') {
  const n = Number(argv[1]), at = argv.indexOf('--running');
  const running = new Set(at < 0 ? [] : readFileSync(argv[at + 1], 'utf8').split('\n').filter(Boolean));
  const done = stood(), left = list().filter((j) => !done.has(key(j)) && !running.has(key(j)));
  const shares = Array.from({ length: n }, () => []), dealt = {};
  for (const j of left) { dealt[j.tier] ??= 0; shares[dealt[j.tier]++ % n].push(key(j)); }
  shares.forEach((s, k) => writeFileSync(join(here, 'shares', `share_${k}.list`), s.join('\n') + '\n'));
  console.log(`${left.length} units left of ${list().length}, ${done.size} stand, ${running.size} run: `
    + shares.map((s, k) => `share ${k} ${s.length}`).join(', '));
} else if (argv[0] === 'stand') {
  const done = stood();
  for (const f of readdirSync(join(here, 'shares')).filter((x) => x.endsWith('.list')).sort()) {
    const units = readFileSync(join(here, 'shares', f), 'utf8').split('\n').filter(Boolean);
    const tiers = {};
    for (const u of units) { const t = u.split(' ')[1]; tiers[t] ??= [0, 0]; tiers[t][1]++; if (done.has(u)) tiers[t][0]++; }
    console.log(`${f}: ${units.filter((u) => done.has(u)).length} of ${units.length} stand; `
      + Object.entries(tiers).map(([t, [a, b]]) => `${t} ${a}/${b}`).join(', '));
  }
} else console.log('one of lay, stand');
