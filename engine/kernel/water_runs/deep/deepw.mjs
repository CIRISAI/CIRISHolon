// three waters by CCSD(T) in aug-cc-pVDZ with moved arms, each of the seven parts in the functions of the three: node deepw.mjs places.json out_dir ONE/OF [--most n]
// places [{i, at: 27 coordinates}] or {"thirds": [[..., x 27]]}; a line a solve: the third by the mean field, second order, CCSD and CCSD(T), hartree
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const { load, laid, waters, nuclei, lay, levels, used, KJ, upTo, bits, f64 } = await import(process.env.S4B ?? join(here, '../past/run4b.mjs'));
const [, , file, dir, share] = process.argv, [one, of] = share.split('/').map(Number), k = process.argv.indexOf('--most'), most = k > 0 ? Number(process.argv[k + 1]) : Infinity;
const wasm = process.env.WASM ?? join(here, 'kernel_deep3w.wasm'), X = load(wasm), module = createHash('sha256').update(readFileSync(wasm)).digest('hex').slice(0, 16);
const j = JSON.parse(readFileSync(file)), all = (j.thirds ?? j).map((x, i) => (Array.isArray(x) ? { i, at: x.slice(-27) } : x));
const read = (f) => readFileSync(f, 'utf8').split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } });
const arm = read(process.env.MOLECULE ?? join(here, '../past/runs/molecule_1of1.jsonl')).find((l) => l.arm).arm;
mkdirSync(dir, { recursive: true });
const done = new Set(readdirSync(dir).filter((f) => /^deep_.*jsonl$/.test(f)).flatMap((f) => read(join(dir, f))).filter((r) => r.module === module).map((r) => r.i));
const own = join(dir, `deep_${one}of${of}.jsonl`);
if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
X.b_basis(1); X.b_reach(3);
let n = 0;
for (let q = one - 1; q < all.length && n < most; q += of) {
  const r = all[q]; if (done.has(r.i)) continue;
  const from = used(); lay(X, 't', waters(r.at).map((w) => nuclei(w)));   // the arms stay as the places have them
  const ok = X.w_solve(), l = ok === 1 ? levels(X, 7) : null, say = l && upTo(4, (m) => l[6][m] - l[3][m] - l[4][m] - l[5][m] + l[0][m] + l[1][m] + l[2][m]);
  appendFileSync(own, `${JSON.stringify({ part: 'deep', module, i: r.i, why: ok === 1 ? 0 : X.t_why(), said: say, level: l && bits(l), seconds: +(used() - from).toFixed(2) })}\n`);
  console.log(`${r.i}: ${say ? say.map((x) => (KJ * x).toFixed(5)).join(' ') : `refused, ${X.t_why()}`}; CCSD past second order ${say ? (KJ * (say[2] - say[1])).toFixed(5) : '-'}, the triples past CCSD ${say ? (KJ * (say[3] - say[2])).toFixed(5) : '-'} kJ/mol; ${(used() - from).toFixed(1)} s`);
  n += 1;
}
console.log('deep ended');
