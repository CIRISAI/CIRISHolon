// triples in aug-cc-pVDZ and aug-cc-pVTZ by the kernel's squares: node runw.mjs places.json out_dir ONE/OF [--most n]      places {"thirds": [[..., x 27]]} or [{i, c}]
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), S4 = process.env.S4L ?? join(here, '../../scripts4l.mjs');
const { lay, load, nuclei, waters, bits, upTo, used } = await import(S4);
const [, , file, dir, share] = process.argv, [one, of] = share.split('/').map(Number), k = process.argv.indexOf('--most'), most = k > 0 ? Number(process.argv[k + 1]) : Infinity;
const wasm = process.env.WASM ?? join(here, 'kernel_s4w.wasm'), X = load(wasm), module = createHash('sha256').update(readFileSync(wasm)).digest('hex').slice(0, 16);
const j = JSON.parse(readFileSync(file)), all = (j.thirds ?? j).map((x, i) => (Array.isArray(x) ? { i, c: x.slice(-27) } : { i: x.i, c: x.c }));
mkdirSync(dir, { recursive: true });
const done = new Set(readdirSync(dir).filter((f) => /^wide_.*jsonl$/.test(f)).flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => { try { const r = JSON.parse(l); return r.module === module ? [r.i] : []; } catch { return []; } })));
const own = join(dir, `wide_${one}of${of}.jsonl`);
if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
let n = 0;
for (const { i, c } of all.filter((_, q) => q % of === one - 1)) {
  if (done.has(i)) continue;
  if (n++ >= most) break;
  const t = used();
  X.b_basis(1); X.b_reach(1); lay(X, 't', waters(c).map(nuclei));
  const why = X.w_third() === 1 ? 0 : X.p_why(), said = why ? [] : upTo(8, (q) => X.l_part(q)), columns = [X.l_squares(0), X.l_squares(1)];
  appendFileSync(own, `${JSON.stringify({ part: 'wide', module, i, c, why, said: bits(said), columns, seconds: +(used() - t).toFixed(1) })}\n`);
  console.log(`${i}: ${why ? `refused, ${why}` : `the third ${said.slice(2, 5).map((v) => (2625.49963948 * v).toFixed(5)).join(' ')}, wider ${said.slice(5, 8).map((v) => (2625.49963948 * v).toFixed(5)).join(' ')}, the shift ${(2625.49963948 * said[0]).toFixed(5)} kJ/mol`}; ${columns.join(' of ')} columns; ${(used() - t).toFixed(1)} s`);
}
console.log('wide ended');
