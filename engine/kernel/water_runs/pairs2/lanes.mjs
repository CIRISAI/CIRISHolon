// The places of places.json solved by kernel_s4b.wasm, as many processes as are started: node lanes.mjs <name>. A place is taken by a claim, a file
// that holds the process's number, and a claim whose process is gone is taken again. A line a solve to solved_<name>.jsonl. Each water is laid at the
// kernel's own molecule. A pair by CCSD(T); a triple by the mean field, or by CCSD where its row says so. A file stop.<name> ends a lane after a solve.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { load, laid, waters, nuclei, lay, levels, used, KJ, upTo, bits, f64, digest } from './run4b.mjs';
const name = process.argv[2], here = new URL('.', import.meta.url).pathname, claims = `${here}claims/`;
const module = digest(`${here}kernel_s4b.wasm`).slice(0, 16), rows = JSON.parse(readFileSync(`${here}places.json`, 'utf8'));
const read = (f) => readFileSync(f, 'utf8').split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } });
const arm = read(`${here}runs/molecule_1of1.jsonl`).find((l) => l.module === module).arm, own = `${here}solved_${name}.jsonl`;
mkdirSync(claims, { recursive: true });
const solved = () => new Set(readdirSync(here).filter((f) => /^solved_.*jsonl$/.test(f)).flatMap((f) => read(here + f)).filter((l) => l.module === module).map((l) => l.i));
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
function claim(i) {
  try { writeFileSync(`${claims}${i}`, String(process.pid), { flag: 'wx' }); return true; } catch { /* another has it */ }
  if (alive(Number(readFileSync(`${claims}${i}`, 'utf8')))) return false;
  writeFileSync(`${claims}${i}`, String(process.pid)); return true;
}
// first the walks' pairs, the pairs at 18 bohr and 400 of the mean field's thirds; then the nearer far pairs and 60 of CCSD's thirds; then the rest
const spread = (r) => (r.i * 0.6180339887) % 1, count = {};
const rank = (r) => (r.src.startsWith('wall') ? 0 : 1);
const order = [...rows];
const X = load(`${here}kernel_s4b.wasm`); X.b_basis(1);
let done = solved(), at = 0;
for (const r of order) {
  if (existsSync(`${here}stop.${name}`)) break;
  if (at++ % 8 === 0) done = solved();
  if (process.argv[3] === 'light' && r.kind === 't' && r.reach === 2) continue;   // leaves the thirds by CCSD, a gigabyte each, to another
  if (done.has(r.i) || !claim(r.i)) continue;
  const from = used(), tier = r.kind; X.b_reach(r.reach); lay(X, tier, waters(r.at).map((w) => nuclei(laid(w, f64(arm)))));
  const ok = X[`${tier}_solve`](...(tier === 'p' ? [3] : [])), n = tier === 'p' ? 3 : 7, l = ok === 1 ? levels(X, n) : null;
  const say = l && (tier === 'p' ? upTo(4, (k) => l[2][k] - l[0][k] - l[1][k]) : upTo(3, (k) => l[6][k] - l[3][k] - l[4][k] - l[5][k] + l[0][k] + l[1][k] + l[2][k]));
  appendFileSync(own, `${JSON.stringify({ i: r.i, kind: r.kind, src: r.src, reach: r.reach, module, why: ok === 1 ? 0 : X[`${tier}_why`](), said: say, level: l && bits(l), seconds: +(used() - from).toFixed(2) })}\n`);
  console.log(`${r.i} ${r.kind} ${r.src} reach ${r.reach}: ${say ? say.map((x) => (KJ * x).toFixed(3)).join(' ') : 'refused'}; ${(used() - from).toFixed(1)} s`);
}
console.log('all done');
