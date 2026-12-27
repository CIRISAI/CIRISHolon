// what a pair's arms answer, by second order: each pair at rest and with each arm and each angle moved by -h and +h.
// usage: node arms1.mjs a/b --places FILE --runs DIR [--kernel FILE]      FILE: { "order": [i…], "pairs": [[x 18]…] }
// a line: { i, module, why, rest: the field's and second order's energy, by: [arm, angle], at: per move the same two }
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts4d.mjs';
import { opened } from './run4d.mjs';
const here = dirname(fileURLToPath(import.meta.url)), arg = (n) => process.argv[process.argv.indexOf(`--${n}`) + 1];
const [a, b] = process.argv[2].split('/').map(Number), runs = arg('runs'), P = JSON.parse(readFileSync(arg('places'), 'utf8'));
const solver = process.argv.includes('--kernel') ? arg('kernel') : join(here, 'kernel_s4b.wasm');
const module = S.digest(solver).slice(0, 16), X = S.load(solver), book = opened({ runs: join(here, 'runs'), solver });
const BY = [0.2265398977419864, 0.2664712974193606], MOVES = [0, 1, 2].flatMap((c) => [-1, 1].map((s) => [0, 1, 2].map((k) => (k === c ? s * BY[c >> 1] : 0))));
mkdirSync(runs, { recursive: true });
const done = new Set(readdirSync(runs).filter((f) => f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(runs, f), 'utf8').split('\n').flatMap((l) => {
  try { const r = JSON.parse(l); return r.module === module ? [r.i] : []; } catch { return []; }
}))), own = join(runs, `arms_${a}of${b}.jsonl`);
if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
X.b_basis(1);
const bits = (v) => { const n = Buffer.alloc(8); n.writeDoubleBE(v); return n.toString('hex'); };
const two = (body) => S.solved(X, 'p', body)[2].slice(0, 2).map(bits);
for (const [n, i] of (P.order ?? P.pairs.map((_, k) => k)).entries()) {
  if (n % b !== a - 1 || done.has(i)) continue;
  const t = process.cpuUsage(), body = S.body(P.pairs[i], book.arm), line = { i, module, why: 0, by: BY };
  X.b_reach(1);
  try {
    line.rest = two(body);
    line.at = [0, 1].flatMap((w) => MOVES.map((m) => two(S.with1(body, book.arm, w, m))));
  } catch (e) { if (!e.why) throw e; line.why = e.why; }
  const u = process.cpuUsage(t);
  appendFileSync(own, `${JSON.stringify({ ...line, seconds: +((u.user + u.system) / 1e6).toFixed(2) })}\n`);
}
