// CCSD(T) of pairs as solved, and the limit's twelve numbers of those under 800 kJ/mol: node solve.mjs places.json OUT.jsonl K/N
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
const F = process.env.FAR, { load, laid, waters, nuclei, lay, levels, used, f64, digest } = await import(`${F}/run4b.mjs`), [, , file, out, kn] = process.argv, L = JSON.parse(readFileSync(file)).pairs, [K, N] = kn.split('/').map(Number);
const module = digest(`${F}/kernel_s4b.wasm`).slice(0, 16), lone = readFileSync(`${F}/molecule_1of1.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const arm = lone.find((l) => l.module === module).arm, X = load(`${F}/kernel_s4b.wasm`); X.b_basis(1);
const key = (x) => x.map((v) => v.toFixed(6)).join(), done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => key(JSON.parse(l).x)) : []);
L.forEach((x, i) => {
  if (i % N !== K - 1 || done.has(key(x))) return;
  const t = used(); X.b_reach(3); lay(X, 'p', waters(x).map((w) => nuclei(laid(w, f64(arm))))); const ok = X.p_solve(3), l = levels(X, 3), said = [0, 1, 2, 3].map((k) => l[2][k] - l[0][k] - l[1][k]);
  appendFileSync(out, `${JSON.stringify({ i, kind: 'p', src: 'the wall', reach: 3, module, why: ok ? 0 : X.p_why?.() ?? 1, said, x, seconds: +(used() - t).toFixed(1) })}\n`); console.log(i, ok, said.map((v) => (v * 2625.4996).toFixed(1)).join(' '), (used() - t).toFixed(1));
});
console.log('ended');
