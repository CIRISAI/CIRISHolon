// The third of three waters by second order in aug-cc-pVDZ, the kernel's own solve (kernel_s4l.wasm), at a list of
// places: node seconds.mjs LIST.json OUT.jsonl a/b. LIST holds { id, x }: 27 numbers, bohr, O H H a water. A line of
// OUT holds { id, why, said }: the third, the field's and the correlation's, kJ/mol. A stopped share goes on
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const K = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'), KJ = 2625.499639479163;
const [list, to, share] = process.argv.slice(2), [a, b] = share.split('/').map(Number);
const L = await import(join(K, 'scripts4l.mjs')), all = JSON.parse(readFileSync(list, 'utf8'));
const lines = existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const done = new Set(lines.map((l) => l.id)), X = L.load(join(K, 'kernel_s4l.wasm'));
mkdirSync(dirname(resolve(to)), { recursive: true });
for (const [q, p] of all.entries()) {
  if (q % b !== a - 1 || done.has(p.id)) continue;
  const got = L.solved(X, 'third', p.x);
  appendFileSync(to, `${JSON.stringify({ id: p.id, why: got.why ?? 0, said: got.said
    ? Array.from(got.said, (v) => +(v * KJ).toFixed(8)) : null })}\n`);
}
