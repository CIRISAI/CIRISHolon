// pairs as given, each arm and angle as it stands, by the kernel's own solvers: node pubdirect.mjs PLACES.json OUT.jsonl a b
// a line: { i, limit, step [the mean, its two ways], why, seconds }, kJ/mol: second order at its limit, and CCSD(T) past it in aug-cc-pVDZ
import { readFileSync, appendFileSync, existsSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const KR = process.env.KR ?? process.cwd(), at = (f) => import(pathToFileURL(join(KR, f)).href);
const H = await at('scripts4h.mjs'), N = await at('scripts4n.mjs'), D = await at('scripts4d.mjs'), L = await at('scripts4l.mjs');
const [LIST, OUT, a, b] = process.argv.slice(2), list = JSON.parse(readFileSync(LIST, 'utf8')), KJ = 2625.4996394799;
const has = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).i) : []);
const Q = L.load(join(KR, 'kernel_s4h.wasm')), X = L.load(join(KR, 'kernel_s4n.wasm')), cpu = () => process.cpuUsage().user / 1e6;
for (const [k, { i, x }] of list.entries()) {
  if (k % +b !== +a - 1 || has.has(i)) continue;
  const t = cpu(), h = H.nextOf(Q, D.waters(x).map(H.nuclei)), u = cpu(), n = h.why ? { why: h.why } : N.narrow(X, x), why = h.why || n.why;
  const line = { i, why, ...(why ? {} : { limit: h.said[1] * KJ, step: [n.step, n.ways.solved, n.ways.both].map((v) => v * KJ) }), seconds: [u - t, cpu() - u].map((v) => +v.toFixed(1)) };
  appendFileSync(OUT, `${JSON.stringify(line)}\n`); console.log(JSON.stringify(line));
}
