// S5f, the layers at rest (briefs/FLOW.md B10a), read on random scripts. The kernel's text is built a second time
// with no layer ever at rest (the last store of $f_rest made 0), and both modules run the same random scripts: at
// every record the two digests must be equal, and so must the counts and the ledgers at the end. A reading beside
// the gate, not one of its tests: the gate's own scripts for the rule are shallow5, aloft and rise.
// usage: node rest5f.mjs [--seed n] [--count n] [--module path.wasm]   (from engine/kernel)
//   --module reads another module against the one with no layer at rest: a planted fault's, to see the harness see it
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { run, cube, ATM, G0 } from './scripts5f.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const SEED = Number(opt('--seed', 1)), COUNT = Number(opt('--count', 300)), MODULE = opt('--module', 'kernel_s5f.wasm');
const sheet = fs.readFileSync('sheet5.bin');

// the module with no layer at rest
const DIR = 'build/rest5f';
fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(`${DIR}/src_s5f`, { recursive: true });
for (const f of fs.readdirSync('src_s5f')) fs.copyFileSync(`src_s5f/${f}`, `${DIR}/src_s5f/${f}`);
{
  const p = `${DIR}/src_s5f/9f_flow5.wat`, s = fs.readFileSync(p, 'utf8');
  const a = s.indexOf('(func $f_rest'), b = s.indexOf('\n(func ', a + 1);
  const body = s.slice(a, b), at = body.lastIndexOf('  (global.set $fQ');
  if (a < 0 || at < 0 || body.split('(global.set $fQ').length !== 2) { console.log('rest5f: $f_rest is not the text this harness edits'); process.exit(2); }
  fs.writeFileSync(p, `${s.slice(0, a)}${body.slice(0, at)}  (global.set $fQ (i32.const 0)))\n${s.slice(b)}`);
  execFileSync('./build_s5f.sh', [`${DIR}/kernel_s5f.wasm`, `${DIR}/src_s5f`], { stdio: 'pipe' });
}
const mods = [MODULE, `${DIR}/kernel_s5f.wasm`].map((p) => new WebAssembly.Module(fs.readFileSync(p)));
function inst(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports;
  new Uint8Array(X.memory.buffer).set(sheet, X.p_base());
  if (X.p_boot(sheet.length) !== 31098) throw new Error('the sheet does not boot');
  return X;
}

// a script from a seed: a box of 1 to 3 a side and 9 to 27 layers, the bench's composites or the cube's, a pool,
// then two to six stretches of ticks, each after some of: a lid, the clock of heat, held faces, an aim, a pull, a push
const HEAT = 2.0e10, c5 = cube(5);
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
function make(seed) {
  const r = rng(seed);
  const nxy = pick(r, [1, 1, 1, 2, 3]), nz = pick(r, [9, 12, 18, 27]);
  const box = r() < 0.3 ? ['box', nxy, nxy, nz, 0.01, 0.01, 0.01] : ['box', nxy, nxy, nz, c5[3], c5[4], c5[5]];
  const s = [box, ['pool', pick(r, [274.0, 300.0, 350.0, 372.0]), pick(r, [0.5, 1.0, 1.5, 3.0, 4.5])], ['settle', 300, 1700.0]];
  const stretches = 2 + Math.floor(r() * 5);
  for (let i = 0; i < stretches; i++) {
    if (r() < 0.5) s.push(['lid', pick(r, [0, 1, 2])]);
    if (r() < 0.6) s.push(['heat', pick(r, [0.0, HEAT, HEAT])]);
    if (r() < 0.6) s.push(['faces', pick(r, ['000010', '000001', '111111', '000011', '110000', '000000']), pick(r, [201.0, 213.0, 260.0, 273.16, 310.0, 350.0, 450.0, 640.0, 799.0])]);
    if (r() < 0.6) s.push(['aim', pick(r, [0.5, 30.0, 300.0, 0.006 * ATM, 0.1 * ATM, ATM, 10.0 * ATM, 260.0 * ATM]), pick(r, [1.02, 1.05, 1.2])]);
    if (r() < 0.3) s.push(['pull', pick(r, [0.0, G0, 4.0, 30.0])]);
    if (r() < 0.2 && nxy > 1) s.push(['push', pick(r, [0.0, 0.5, 3.0]), pick(r, [0.0, 0.3])]);
    s.push(['ticks', pick(r, [100, 300, 600, 1000]), 0]);
  }
  return s;
}

let parted = 0, records = 0, ticks = 0n, first = '';
const t0 = Date.now();
for (let n = 0; n < COUNT; n++) {
  const script = make(SEED + n);
  const outs = mods.map((m) => {
    const X = inst(m), d = [];
    let err = '';
    try { run(X, script, () => d.push(X.f_digest()), null); } catch (e) { err = String(e.message).slice(0, 80); }
    const end = [0, 1, 2, 3, 4].map((i) => `${X.f_count(i)}/${X.f_book(i, 0)}/${X.f_book(i, 1)}`).join(' ');
    return { d, err, end, ticks: X.f_count(0) };
  });
  const [a, b] = outs;
  records += b.d.length; ticks += b.ticks;
  const same = a.err === b.err && a.end === b.end && a.d.length === b.d.length && a.d.every((x, i) => x === b.d[i]);
  if (!same) { parted++; if (!first) first = `seed ${SEED + n}: ${JSON.stringify(script)}`; }
}
console.log(`rest5f: ${MODULE} beside the same text with no layer at rest, ${COUNT} random scripts from seed ${SEED}: ${records} records, ${ticks} ticks, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (first) console.log(`  the first that parts: ${first}`);
console.log(`S5f layers at rest: ${COUNT - parted}/${COUNT} scripts equal at every record`);
process.exit(parted ? 1 : 0);
