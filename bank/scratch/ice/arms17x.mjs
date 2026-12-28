// The held water's arms moved while the arms of all sixteen others stand 0.05 bohr longer, for one solve of all seventeen
// usage: node arms17x.mjs     springv/arms17x.json: of rings17.json the places at rest and with an arm or the angle moved, every other water's two arms 0.05 bohr longer
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), LONGER = 0.05, { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8'));
const longer = (w) => { const o = w.slice(0, 3); return [...o, ...[3, 6].flatMap((h) => { const u = [0, 1, 2].map((k) => w[h + k] - o[k]), l = Math.hypot(...u); return u.map((v, k) => o[k] + (v * (1 + (LONGER / l)))); })]; };
const out = places.filter((p) => /^(rest|arm|angle)/.test(p.move)).map((p) => ({ ...p, id: `${p.id}.x`, x: [...p.x.slice(0, 9), ...Array.from({ length: 16 }, (_, k) => longer(p.x.slice(9 * (k + 1), 9 * (k + 2)))).flat()].map((v) => +v.toFixed(10)) }));
writeFileSync(join(here, 'springv', 'arms17x.json'), `${JSON.stringify({ what: `arms17x.mjs: seventeen waters a place, bohr; the arms of the sixteen others ${LONGER} bohr longer`, places: out })}\n`);
console.log(out.length, 'places of', out[0].x.length / 9, 'waters');
