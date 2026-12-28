// F4 of a forming: ice at 240 K where nothing pushes on its sides, law 7 and the formed law, and their difference.
// usage: node f4.mjs NAME [--from ps]     the walks of walks/NAME (walks.sh), past 10 ps where none is named
// A seed is one start's two sides. Its side at rest is where the line through its two pushes is nothing, and its
// density and its energy stand on the line there. A law's number is the mean of its seeds. Its error is the scatter
// of the walks' blocks of 10 ps carried through the line: two seeds are too few to say it of themselves, and their
// half distance stands beside it. The last lines are the two laws on one walk's places, with no noise of two walks.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2), from = argv.includes('--from') ? Number(argv[argv.indexOf('--from') + 1]) : 10;
const root = join(dirname(fileURLToPath(import.meta.url)), 'walks', argv[0]);
const sum = (v) => v.reduce((a, x) => a + x, 0), mean = (v) => sum(v) / v.length;
const sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length * (v.length - 1)));
const LINE = new RegExp('^\\s*(\\S+) ps {2}(\\S+) g/cm3 {2}(\\S+) kJ/mol.*push (\\S+) MPa {2}beside (\\S+) kJ/mol, '
  + '(\\S+) on');
const pm = (x, e, d) => `${x.toFixed(d)} ± ${e.toFixed(d)}`, got = {}, beside = {};
for (const law of ['law7', 'formed']) {
  const seeds = new Map();
  for (const f of readdirSync(join(root, law)).filter((x) => x.endsWith('.txt'))) {
    const text = readFileSync(join(root, law, f), 'utf8'), [, seed] = /_(\d+)\.txt/.exec(f);
    if (!text.includes('ended')) throw new Error(`${law}/${f} has not ended`);
    const side = Number(/side ([\d.]+)/.exec(text)[1]);
    const rows = text.split('\n').map((l) => LINE.exec(l)).filter(Boolean).map((l) => l.slice(1).map(Number))
      .filter(([ps]) => ps > from);
    const blocks = Array.from({ length: Math.floor(rows.length / 4) }, (_, i) => rows.slice(4 * i, 4 * (i + 1)));
    const of = (c) => { const v = blocks.map((b) => mean(b.map((r) => r[c]))); return [mean(v), sem(v)]; };
    if (!seeds.has(seed)) seeds.set(seed, []);
    seeds.get(seed).push({ side, rho: of(1), e: of(2), push: of(3) });
    (beside[law] ??= []).push([of(4)[0], of(5)[0]]);
  }
  const each = [...seeds.values()].map((v) => {
    const [a, b] = v.sort((p, q) => p.side - q.side), t = a.push[0] / (a.push[0] - b.push[0]);
    const dt = Math.hypot((1 - t) * a.push[1], t * b.push[1]) / (a.push[0] - b.push[0]);
    const at = (w) => [a[w][0] + (t * (b[w][0] - a[w][0])), Math.hypot((1 - t) * a[w][1], t * b[w][1],
      dt * (b[w][0] - a[w][0]))];
    return { side: [a.side + (t * (b.side - a.side)), dt * (b.side - a.side)], rho: at('rho'), e: at('e') };
  });
  got[law] = Object.fromEntries(['side', 'rho', 'e'].map((w) => [w, [mean(each.map((s) => s[w][0])),
    Math.hypot(...each.map((s) => s[w][1])) / each.length, Math.abs(each[0][w][0] - each[1][w][0]) / 2]]));
}
console.log('| ice at 240 K, nothing pushes on its sides | side, Å | density, g/cm3 | energy, kJ/mol a molecule |');
console.log('|---|---|---|---|');
const DIGITS = { side: 3, rho: 4, e: 3 }, row = (g) => ['side', 'rho', 'e'].map((w) => `${pm(g[w][0], g[w][1],
  DIGITS[w])}` + ` (seeds ${g[w][2].toFixed(DIGITS[w])})`).join(' | ');
for (const [law, name] of [['law7', 'law 7'], ['formed', 'the formed law']])
  console.log(`| ${name} | ${row(got[law])} |`);
console.log(`| the formed law less law 7 | ${['side', 'rho', 'e'].map((w) => pm(got.formed[w][0] - got.law7[w][0],
  Math.hypot(got.formed[w][1], got.law7[w][1]), DIGITS[w])).join(' | ')} |`);
for (const [law, s] of [['law7', 1], ['formed', -1]]) {
  const v = beside[law], of = (c) => v.map((x) => s * x[c]);
  console.log(`on ${v.length} walks of ${law}, one walk's places read by both, the formed law less law 7: `
    + `${pm(mean(of(0)), sem(of(0)), 4)} kJ/mol a molecule, ${pm(mean(of(1)), sem(of(1)), 2)} MPa on the sides`);
}
