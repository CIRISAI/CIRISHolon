// Three waters past second order, by the kernel's own solve: node threes.mjs LIST.json OUT.jsonl a/b [c|w]
// LIST holds { id, x }: 27 numbers, bohr, O H H a water. A line of OUT holds { id, tier, why, said, seconds }: said in
// kJ/mol is the third by the field, by second order, by CCSD and by CCSD(T) for c (kernel_s4c.wasm), and what
// l_part says of the two spaces for w (kernel_s4w.wasm). A stopped share goes on where it stood
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const K = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'), KJ = 2625.499639479163;
const [list, to, share, tier = 'c'] = process.argv.slice(2), [a, b] = share.split('/').map(Number);
const [H, W] = await Promise.all(['scripts4h', 'scripts4w'].map((f) => import(join(K, `${f}.mjs`))));
const lines = existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const done = new Set(lines.map((l) => `${l.id} ${l.tier}`)), all = JSON.parse(readFileSync(list, 'utf8'));
mkdirSync(dirname(resolve(to)), { recursive: true });
const X = H.load(join(K, tier === 'w' ? 'kernel_s4w.wasm' : 'kernel_s4c.wasm'));
for (const [q, p] of all.entries()) {
  if (q % b !== a - 1 || done.has(`${p.id} ${tier}`)) continue;
  const from = process.cpuUsage(), got = tier === 'w' ? W.wide(X, p.x) : W.deep(X, p.x);
  const t = process.cpuUsage(from);
  appendFileSync(to, `${JSON.stringify({ id: p.id, tier, why: got.why, said: got.why ? null
    : Array.from(got.said, (v) => v * KJ), seconds: +((t.user + t.system) / 1e6).toFixed(1) })}\n`);
}
