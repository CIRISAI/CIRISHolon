// L1 plants (SPEC_L1.md section 10): each edit is made to a copy of src/, the kernel is rebuilt, gatel1.mjs --no-speed is run,
// and it must exit non-zero ("caught"). The unplanted copy is built and run first and must be GREEN (the control).
// Every edit is an exact-string replacement (whitespace-tolerant) that must match exactly once, else the run stops with an error.
import fs from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
const here = dirname(fileURLToPath(import.meta.url));
const LOOP = 'b0_loop1.wat', TABLE = 'b1_table_l1.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
// edit(anchor, replacement): exactly one match of anchor (whitespace-tolerant), else the count
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

const plants = [
  ['LP1', 'the contact first term (-0.5) Up written (0.5) Up', [[LOOP,
    edit('(call $l1_mrs (global.get $LM_TT) (f64.const -0.5) (global.get $LM_SP))',
         '(call $l1_mrs (global.get $LM_TT) (f64.const 0.5) (global.get $LM_SP))')]]],
  ['LP2', 'GW_1 and GW_0 exchanged in the rule ($l1_gw)', [[LOOP,
    edit('(func $l1_gw (param $i i32) (result f64) (select (global.get $L1_GW0) (select (global.get $L1_GW1)',
         '(func $l1_gw (param $i i32) (result f64) (select (global.get $L1_GW1) (select (global.get $L1_GW0)')]]],
  ['LP3', 'the children pushed in reverse order', [[LOOP,
    edit('(local.set $ch (i32.add (local.get $nd) (i32.shl (local.get $c) (i32.const 7))))',
         '(local.set $ch (i32.add (local.get $nd) (i32.shl (i32.sub (i32.const 7) (local.get $c)) (i32.const 7))))')]]],
  ['LP4', 'S1 moved by one unit in the last place (hex-float mantissa + 1)', [[TABLE,
    (s) => { const r = /(\(global \$L1_S1 f64 \(f64\.const -?0x1\.)([0-9a-f]{13})(p-?\d+\)\))/g;
      const k = (s.match(r) || []).length; if (k !== 1) return k;
      return s.replace(r, (_, a, m, c) => { const n = BigInt('0x' + m) + 1n;
        if (n >= (1n << 52n)) throw new Error('LP4: mantissa overflow'); return a + n.toString(16).padStart(13, '0') + c; }); }]]],
  ['LP5', 'cl without its minus sign', [[LOOP,
    edit(`(local.set $lr (f64.neg (f64.mul (local.get $pref) (f64.div (local.get $cr) (local.get $n)))))
          (local.set $li (f64.neg (f64.mul (local.get $pref) (f64.div (f64.neg (local.get $ci)) (local.get $n)))))`,
         `(local.set $lr (f64.mul (local.get $pref) (f64.div (local.get $cr) (local.get $n))))
          (local.set $li (f64.mul (local.get $pref) (f64.div (f64.neg (local.get $ci)) (local.get $n))))`)]]],
  ['LP6', "the fourth image's shift on axis 1 dropped", [[LOOP,
    edit('(f64.add (local.get $l0) (global.get $L1_TWO_PI)) (f64.add (local.get $l1) (global.get $L1_TWO_PI))',
         '(f64.add (local.get $l0) (global.get $L1_TWO_PI)) (local.get $l1)')]]],
  ['LP7', "step 4's ew put back as SPEC_L1.md wrote it (1 - 2 q, 2 sqrt(q (1 - q))); caught by LG1 corner", [[LOOP,
    edit(`(f64.store offset=8 (global.get $LS_SC) (f64.sub (f64.mul (f64.const 2.0) (local.get $omq)) (f64.const 1.0)))
          (f64.store offset=16 (global.get $LS_SC)
            (f64.mul (f64.const 2.0) (f64.sqrt (f64.mul (local.get $q) (local.get $omq)))))`,
         `(f64.store offset=8 (global.get $LS_SC) (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $q))))
          (f64.store offset=16 (global.get $LS_SC)
            (f64.mul (f64.const 2.0)
              (f64.sqrt (f64.mul (local.get $q) (f64.sub (f64.const 1.0) (local.get $q))))))`)]]],
];

function buildRun(dir, tag) {
  const wasm = join(dir, `${tag}.wasm`);
  execFileSync(join(here, 'build.sh'), [dir, wasm], { stdio: 'pipe' });
  // A plant in the rule or the tree can stop a base box from converging before maxd (8^12 boxes): the gate is then
  // stopped after 90 s and the plant is counted caught, with that said.
  const r = spawnSync('node', [join(here, 'gatel1.mjs'), wasm, '--no-speed'], { encoding: 'utf8', timeout: 90000 });
  const timedOut = r.status === null;
  return { status: timedOut ? 124 : r.status, out: (r.stdout || '') + (r.stderr || '') + (timedOut ? '\nLG1 base FAIL (the gate did not finish in 90 s: a base box did not converge)\n' : '') };
}
function copySrc(dir) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
}

// the control: the unplanted copy must be green
{
  const dir = join(here, 'build', 'plantl1_control'); copySrc(dir);
  const c = buildRun(dir, 'plantl1_control');
  if (c.status !== 0) { console.log('CONTROL RED: the unplanted copy fails gatel1.mjs --no-speed; plants not run\n' + c.out); process.exit(1); }
  console.log('control GREEN (unplanted copy passes gatel1.mjs --no-speed)');
}
let caught = 0;
for (const [name, what, edits] of plants) {
  const dir = join(here, 'build', `plantl1_${name}`); copySrc(dir);
  for (const [f, ed] of edits) {
    const p = join(dir, f), s = ed(fs.readFileSync(p, 'utf8'));
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  const r = buildRun(dir, `plantl1_${name}`);
  const red = r.out.split('\n').filter((l) => /FAIL/.test(l)).map((l) => l.split(' ').slice(0, 2).join(' '));
  const ok = r.status !== 0;
  if (ok) caught++;
  console.log(`${name} ${ok ? 'caught' : 'NOT CAUGHT'} (${what}; red: ${[...new Set(red)].join(', ') || 'none'})`);
}
console.log(`L1 plants: ${caught}/${plants.length} caught`);
process.exit(caught === plants.length ? 0 : 1);
