// pairs at laid places, the arms where the place has them, by second order: both waters alone and the pair.
// usage: node laid1.mjs a/b --places FILE --runs DIR [--kernel FILE]      FILE: { "pairs": [[x 18]…] }, bohr
// a line: { i, module, why, at: for the one, the other and the pair the field's and second order's energy }
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts4d.mjs';
const here = dirname(fileURLToPath(import.meta.url)), arg = (n) => process.argv[process.argv.indexOf(`--${n}`) + 1];
const [a, b] = process.argv[2].split('/').map(Number), runs = arg('runs'), P = JSON.parse(readFileSync(arg('places'), 'utf8'));
const solver = process.argv.includes('--kernel') ? arg('kernel') : join(here, 'kernel_s4b.wasm');
const module = S.digest(solver).slice(0, 16), X = S.load(solver);
mkdirSync(runs, { recursive: true });
const done = new Set(readdirSync(runs).filter((f) => f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(runs, f), 'utf8').split('\n').flatMap((l) => {
  try { const r = JSON.parse(l); return r.module === module ? [r.i] : []; } catch { return []; }
}))), own = join(runs, `laid_${a}of${b}.jsonl`);
if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
X.b_basis(1);
const bits = (v) => { const n = Buffer.alloc(8); n.writeDoubleBE(v); return n.toString('hex'); };
for (const [i, c] of P.pairs.entries()) {
  if (i % b !== a - 1 || done.has(i)) continue;
  const t = process.cpuUsage(), line = { i, module, why: 0 };
  X.b_reach(1);
  try { line.at = S.solved(X, 'p', S.waters(c)).map((l) => l.slice(0, 2).map(bits)); } catch (e) { if (!e.why) throw e; line.why = e.why; }
  const u = process.cpuUsage(t);
  appendFileSync(own, `${JSON.stringify({ ...line, seconds: +((u.user + u.system) / 1e6).toFixed(2) })}\n`);
}
