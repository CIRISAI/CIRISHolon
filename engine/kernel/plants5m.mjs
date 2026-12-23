// S5m plants (SCAFFOLD.md section 15.7's table as SPEC_S5.md Amendment 24 item 5 lists it): each edit is made to a
// copy of src_s5/ and of src_s5m/00_memory.wat, the two modules are rebuilt (build.sh, build_s5m.sh), and gate5m.mjs
// is run on them with --no-l2 --no-cost. The FIRST-named gate must be red, and no gate outside the list may be.
// Every edit must match exactly once. The lists are Amendment 24's, derived there from the gates' rows before the
// first run of this file: the first-named gate, the gates the fault turns red with it, and the gates a run that
// halts or is not made under the fault turns red.
// The control: gate5m.mjs on the unplanted modules runs first, and under each plant the gate lines and read lines
// that differ from the control's are printed (the L10 report, which carries script times, is left out).
// The builds are made one at a time; the gate runs go --jobs at a time (default 3), each in a process of its own.
// usage: node plants5m.mjs [--build-only] [--jobs N] [name ...]   (from engine/kernel; no names: all 22)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const W = 'src_s5/99_water5.wat', MM = 'src_s5m/00_memory.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
// an edit made inside one function's text: from its "(func $name" to the next function's
const within = (name, ed) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  const next = s.indexOf('\n(func ', a + 1);
  const b = next < 0 ? s.length : next;
  const r = ed(s.slice(a, b));
  return typeof r === 'number' ? r : s.slice(0, a) + r + s.slice(b);
};
// a function added before $m_step's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};

// the coarse sites, one pass: BODY is run for each site of each coarse molecule, the site's slot in $c (bytes
// from a region's base), its row in $row and its index in the molecule in $k
const coarsePass = (tag, body) => `  (local.set $m (i32.const 0))
  (block $d${tag}
    (loop $l${tag}
      (br_if $d${tag} (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.load offset=0 (call $m_mol (local.get $m)))
        (then
          (local.set $row (call $m_row (local.get $m)))
          (local.set $ns (call $m_nsites (local.get $row)))
          (local.set $k (i32.const 0))
          (block $kd${tag}
            (loop $kl${tag}
              (br_if $kd${tag} (i32.ge_u (local.get $k) (local.get $ns)))
              (local.set $c (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k))))
${body}
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl${tag})))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l${tag})))
`;
const PLANT_LOCALS = `  (local $n i32) (local $m i32) (local $k i32) (local $ns i32) (local $row i32) (local $c i32) (local $p i32)
  (local $x f64) (local $y f64) (local $z f64) (local $mall f64) (local $mk f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))
`;
// rule 2's move without its kick: V = P / M over the coarse sites, every coarse site r = r + (V dt)
const PLANT_MOVE = `(func $plant_move (param $dt f64)
${PLANT_LOCALS}${coarsePass('a', `              (local.set $p (i32.add (global.get $V5) (local.get $c)))
              (local.set $mk (call $m_mass (local.get $row) (local.get $k)))
              (local.set $x (f64.add (local.get $x) (f64.mul (local.get $mk) (f64.load offset=0 (local.get $p)))))
              (local.set $y (f64.add (local.get $y) (f64.mul (local.get $mk) (f64.load offset=8 (local.get $p)))))
              (local.set $z (f64.add (local.get $z) (f64.mul (local.get $mk) (f64.load offset=16 (local.get $p)))))
              (local.set $mall (f64.add (local.get $mall) (local.get $mk)))`)}  (if (f64.eq (local.get $mall) (f64.const 0.0)) (then (return)))
  (local.set $x (f64.mul (f64.div (local.get $x) (local.get $mall)) (local.get $dt)))
  (local.set $y (f64.mul (f64.div (local.get $y) (local.get $mall)) (local.get $dt)))
  (local.set $z (f64.mul (f64.div (local.get $z) (local.get $mall)) (local.get $dt)))
${coarsePass('b', `              (local.set $p (i32.add (global.get $R5) (local.get $c)))
              (f64.store offset=0 (local.get $p) (f64.add (f64.load offset=0 (local.get $p)) (local.get $x)))
              (f64.store offset=8 (local.get $p) (f64.add (f64.load offset=8 (local.get $p)) (local.get $y)))
              (f64.store offset=16 (local.get $p) (f64.add (f64.load offset=16 (local.get $p)) (local.get $z)))`)})

`;
// rule 2's kick without its move: F and M over the coarse sites, a = ACCEL / M, every coarse site v = v + ((F a) dt)
const PLANT_KICK = `(func $plant_kick (param $dt f64)
${PLANT_LOCALS}${coarsePass('a', `              (local.set $p (i32.add (global.get $F5) (local.get $c)))
              (local.set $x (f64.add (local.get $x) (f64.add (f64.load offset=0 (local.get $p)) (f64.const 0.0))))
              (local.set $y (f64.add (local.get $y) (f64.add (f64.load offset=8 (local.get $p)) (f64.const 0.0))))
              (local.set $z (f64.add (local.get $z) (f64.add (f64.load offset=16 (local.get $p)) (f64.const 0.0))))
              (local.set $mall (f64.add (local.get $mall) (call $m_mass (local.get $row) (local.get $k))))`)}  (if (f64.eq (local.get $mall) (f64.const 0.0)) (then (return)))
  (local.set $mk (f64.div (global.get $m_ACCEL) (local.get $mall)))
  (local.set $x (f64.mul (f64.mul (local.get $x) (local.get $mk)) (local.get $dt)))
  (local.set $y (f64.mul (f64.mul (local.get $y) (local.get $mk)) (local.get $dt)))
  (local.set $z (f64.mul (f64.mul (local.get $z) (local.get $mk)) (local.get $dt)))
${coarsePass('b', `              (local.set $p (i32.add (global.get $V5) (local.get $c)))
              (f64.store offset=0 (local.get $p) (f64.add (f64.load offset=0 (local.get $p)) (local.get $x)))
              (f64.store offset=8 (local.get $p) (f64.add (f64.load offset=8 (local.get $p)) (local.get $y)))
              (f64.store offset=16 (local.get $p) (f64.add (f64.load offset=16 (local.get $p)) (local.get $z)))`)})

`;
const REST_CALL = '    (then (call $m_rest (local.get $dt))))';
const HOP_FIRST = `(local.set $j
                (i32.load16_u offset=2 (i32.add (global.get $DEG5) (i32.shl (local.get $i) (i32.const 2)))))`;
const AT_REST_ROW = `          (if (i32.and (i32.ne (i32.load offset=0 (local.get $mi)) (i32.const 0))  ;; coarse
                (i32.ne (i32.load offset=4 (local.get $mi)) (i32.const 0)))  ;; cprev
            (then
              (local.set $hop (i32.const 1))`;
const CHAIN_LINK = `          (if (i32.eqz
                (i32.and (i32.ne (i32.load offset=0 (local.get $mi)) (i32.const 0))  ;; coarse
                  (i32.ne (i32.load offset=4 (local.get $mi)) (i32.const 0))))  ;; cprev
            (then (local.set $nx (local.get $m))))`;
const BIRTH_OK = `                        (i32.or (i32.lt_s (i32.load offset=20 (local.get $mp)) (i32.const 3))  ;; dwell
                          (i32.ne (i32.load offset=8 (local.get $mp)) (i32.const -1)))  ;; grp
                        (i32.ne (i32.load offset=0 (local.get $mp)) (i32.const 0)))  ;; coarse`;

// [name, the stake's row, the list (first-named first), edits]
const plants = [
  ['rest_moved_by_v_dt', 'rule 3\'s coarse sites moved by rule 2\'s V dt', ['L3', 'L1', 'L6', 'L7'],
    [[W, before('m_step', PLANT_MOVE)],
      [W, within('m_step', sub(REST_CALL, '    (then (call $m_rest (local.get $dt)) (call $plant_move (local.get $dt))))'))]]],
  ['rest_kicked_by_dv', 'rule 3\'s coarse sites kicked by rule 2\'s dv (positions held)', ['L3', 'L1'],
    [[W, before('m_step', PLANT_KICK)],
      [W, within('m_step', sub(REST_CALL, '    (then (call $m_rest (local.get $dt)) (call $plant_kick (local.get $dt))))'))]]],
  ['impulse_without_dt', 'the impulse summed without dt', ['L4', 'L1'],
    [[W, within('m_rest', sub('(f64x2.mul (local.get $sxy) (f64x2.splat (local.get $dt)))', '(local.get $sxy)'))],
      [W, within('m_rest', sub('(f64.mul (local.get $sz) (local.get $dt))', '(local.get $sz)'))]]],
  ['impulse_over_every_site', 'the impulse summed over every site, fine and coarse', ['L4', 'L1'],
    [[W, within('m_rest', sub('      (if (i32.load offset=0 (call $m_mol (local.get $m)))  ;; coarse', '      (if (i32.const 1)'))]]],
  ['set_rule_3_stores_2', 'm_set_rule(3) stores 2', ['L3', 'L1', 'L4', 'L5', 'L6', 'L7'],
    [[W, within('m_set_rule', sub('(select (local.get $k) (i32.const 0)', '(select (select (i32.const 2) (local.get $k) (i32.eq (local.get $k) (i32.const 3))) (i32.const 0)'))]]],
  ['guard_box_as_box', 'the guard\'s widened box read as the box (a lone molecule handed up at the face)', ['L6', 'L1', 'L4', 'L5'],
    [[W, within('m_refresh', sub('(f64.add (f64.load offset=720 (global.get $HEAD0)) (f64.load offset=936 (global.get $HEAD0))))  ;; fhalf, guard5', '(f64.load offset=720 (global.get $HEAD0)))  ;; fhalf'))]]],
  ['guard_never_read', 'no molecule handed up alone (the guard never read)', ['L6', 'L1', 'L7', 'L3', 'L4'],
    [[W, within('m_refresh', sub(`    (i32.and (i32.ge_s (i32.load offset=928 (global.get $HEAD0)) (i32.const 2))  ;; rule5
      (f64.gt (f64.load offset=936 (global.get $HEAD0)) (f64.const 0.0))))  ;; guard5`, '    (i32.const 0))'))]]],
  ['wide_box_without_y', 'the widened box without its bound in y', ['L7', 'L1', 'L3', 'L4', 'L6'],
    [[W, within('m_beyond', sub('(if (call $m_box (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p))', '(if (call $m_box (f64.load offset=0 (local.get $p)) (f64.load offset=704 (global.get $HEAD0))'))]]],
  ['birth_in_coarse_cell', 'a birth allowed in a cell that holds a coarse molecule', ['L1', 'L3', 'L6', 'L7'],
    [[W, within('m_close', sub(BIRTH_OK, BIRTH_OK.replace('(i32.ne (i32.load offset=0 (local.get $mp)) (i32.const 0)))  ;; coarse', '(i32.const 0))  ;; coarse')))]]],
  ['walk_rest_row_nothing', 'the walk: a row whose first molecule is at rest visits nothing', ['L1', 'L6', 'L5'],
    [[W, within('m_forces', sub(HOP_FIRST, '(local.set $j (local.get $n))'))]]],
  ['walk_fine_now_only', 'the walk: "fine now or before" read as "fine now" (a pair that leaves is not visited)', ['L6', 'L1'],
    [[W, within('m_forces', sub(CHAIN_LINK, `          (if (i32.eqz (i32.load offset=0 (local.get $mi)))  ;; coarse
            (then (local.set $nx (local.get $m))))`))],
      [W, within('m_forces', sub(AT_REST_ROW, `          (if (i32.ne (i32.load offset=0 (local.get $mi)) (i32.const 0))  ;; coarse
            (then
              (local.set $hop (i32.const 1))`))]]],
  ['walk_rest_from_second', 'the walk: a row at rest visits its partners from the second on', ['L1', 'L5', 'L6'],
    [[W, within('m_forces', sub(HOP_FIRST, `${HOP_FIRST}
              (if (i32.lt_u (local.get $j) (local.get $n))
                (then
                  (local.set $j
                    (i32.load16_u offset=2 (i32.add (global.get $DEG5) (i32.shl (local.get $j) (i32.const 2)))))))`))]]],
  ['scene6_copy_transposed', 'scene 6\'s copy moved by (t div 3, t mod 3)', ['L1'],
    [[W, within('m_start', sub('(local.set $tx (f64.mul (f64.convert_i32_u (i32.rem_u (local.get $t) (i32.const 3)))', '(local.set $tx (f64.mul (f64.convert_i32_u (i32.div_u (local.get $t) (i32.const 3)))'))],
      [W, within('m_start', sub('(local.set $ty (f64.mul (f64.convert_i32_u (i32.div_u (local.get $t) (i32.const 3)))', '(local.set $ty (f64.mul (f64.convert_i32_u (i32.rem_u (local.get $t) (i32.const 3)))'))]]],
  ['partition_3_across', 'the partition of scene 6 read with 3 cells across', ['L1', 'L5'],
    [[W, within('m_close', sub(`    (then
      (local.set $ncx (i32.const 9))
      (local.set $E (f64.div (local.get $L) (f64.const 9.0)))))`, '    (then (nop)))'))]]],
  ['mesh_site_bytes_s5', 'the mesh module\'s SITE_BYTES left at S5\'s 10,368 (the force region cleared for 144 molecules)', ['L1', 'L3', 'L4', 'L5', 'L6', 'L7'],
    [[MM, sub('(global $SITE_BYTES i32 (i32.const 93312))', '(global $SITE_BYTES i32 (i32.const 10368))')]]],
  ['mesh_f5_at_relv5', 'the mesh module\'s $F5 at $RELV5\'s base', ['L9', 'L1', 'L4', 'L5', 'L6', 'L7'],
    [[MM, sub('(global $F5       i32 (i32.const 0x1EBE000))', '(global $F5       i32 (i32.const 0x1ED5000))')]]],
  ['fine_not_moved_rule3', 'the fine molecules of a rule-3 frame not moved (their travel skipped)', ['L5', 'L1'],
    [[W, within('m_step', sub('      (if (i32.eq (local.get $m) (local.get $m2))', '      (if (i32.or (i32.eq (local.get $m) (local.get $m2)) (i32.eq (local.get $rule) (i32.const 3)))'))]]],
  ['init_m_not_refused_on_s5', 'm_init_m not refused on S5\'s memory', ['L1'],
    [[W, within('m_init_m', sub('(i32.or (i32.ne (local.get $scene) (i32.const 6)) (i32.lt_u (global.get $N_MAX) (i32.const 1296)))', '(i32.ne (local.get $scene) (i32.const 6))'))]]],
  // added by Amendment 24 item 5: the texts that carry no physics and were written for the step's cost
  ['lane_two_reads_memory_next', 'a row at rest: the second lane reads the molecule next in memory, the walk the chain\'s next (added)', ['L1', 'L5', 'L6', 'L7'],
    [[W, within('m_forces', sub('                    (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $j2) (i32.const 3)) (i32.const 24)))\n                    (local.get $rb)', '                    (i32.add (local.get $rb) (i32.const 72))\n                    (local.get $rb)'))]]],
  ['row_passes_on_first_lane', 'the pair row passes two molecules on the first lane\'s distance alone (added)', ['L1', 'L3', 'L4', 'L5', 'L6', 'L7'],
    [[W, within('m_forces', sub('(if (i32.and (local.get $vok) (i32.eqz (local.get $pm)))', '(if (i32.and (local.get $vok) (i32.eqz (i32.and (local.get $pm) (i32.const 1))))'))]]],
  ['second_lane_travels_twice', 'the travel\'s second lane travels again on its own turn (added)', ['L1', 'L5', 'L6'],
    [[W, within('m_step', sub('      (if (i32.eq (local.get $m) (local.get $m2))', '      (if (i32.const 0)'))]]],
  ['scan_stops_at_first_member', 'a composite\'s scan stops at its lowest member (added)', ['L1', 'L3', 'L4', 'L5', 'L6', 'L7'],
    [[W, within('m_after', sub('(select (i32.sub (local.get $nx) (i32.const 1)) (local.get $n) (local.get $nx)))', '(local.get $n))'))]]],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 3;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown plant: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(L\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the gate lines and read lines of one gate5m.mjs output, keyed
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    let m = l.match(/^(L\d+) /);
    if (m && !l.startsWith('L10 report')) { map.set(m[1], l); continue; }
    m = l.match(/^ {2}(L\d+) read: /);
    if (m) { const k = (seen[m[1]] = (seen[m[1]] ?? 0) + 1); map.set(`${m[1]} read ${k}`, l); }
  }
  return map;
}
const LIMIT_MS = 45 * 60 * 1000;
const gate = (s, m) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5m.mjs', s, m, '--no-l2', '--no-cost'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});

// ---- the builds, one at a time ---------------------------------------------------------------------
const dirOf = (name) => `build/plant5m_${name}`;
let built = 0;
for (const [name, , , edits] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src_s5`, { recursive: true });
  fs.mkdirSync(`${dir}/src_s5m`, { recursive: true });
  for (const f of fs.readdirSync('src_s5')) fs.copyFileSync(`src_s5/${f}`, `${dir}/src_s5/${f}`);
  fs.copyFileSync(MM, `${dir}/${MM}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let outS, outM;
  try {
    outS = execFileSync('./build.sh', [`${dir}/src_s5`, `${dir}/kernel_s5.wasm`], { stdio: 'pipe', encoding: 'utf8' });
    outM = execFileSync('./build_s5m.sh', [`${dir}/kernel_s5m.wasm`, `${dir}/src_s5`, `${dir}/${MM}`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5.wasm ${outS.trim().split('\n').join(' ')}; kernel_s5m.wasm ${outM.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5m plants built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate('kernel_s5.wasm', 'kernel_s5m.wasm');
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5m.mjs --no-l2 --no-cost on the unplanted kernel_s5.wasm and kernel_s5m.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^L\d+ [^\n]*?: (PASS|FAIL)|kernel gates: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (!fs.existsSync('pins5m.json')) console.log('pins5m.json absent: the control is red for want of pins, and a verdict below is read only with pins5m.json');

const results = new Array(todo.length);
let nextJob = 0;
async function worker() {
  for (;;) {
    const i = nextJob++;
    if (i >= todo.length) return;
    const dir = dirOf(todo[i][0]);
    const r = await gate(`${dir}/kernel_s5.wasm`, `${dir}/kernel_s5m.wasm`);
    fs.writeFileSync(`${dir}/gate5m.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, todo.length) }, worker));

let ok = 0, moved = 0;
todo.forEach(([name, row, list], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  const good = !r.over && failed.includes(list[0]) && failed.every((g) => list.includes(g));
  if (good) ok++;
  const outside = failed.filter((g) => !list.includes(g));
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name} (${row}): red ${failed.join(',') || 'none'} (named ${list[0]}; allowed ${list.join(',')}`
    + `${outside.length ? `; outside the list ${outside.join(',')}` : ''}; exit ${r.status}${r.over ? ', stopped at the limit' : ''}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5m.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  let changed = 0;
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (control.keys.get(key) !== l) { changed++; console.log(`  + ${show(l)}`); }
  for (const [key, l] of control.keys) if (!k.has(key)) { changed++; console.log(`  - ${show(l)}`); }
  if (changed) moved++; else console.log('  (every gate line and read line equals the control\'s)');
});
console.log(`S5m plants: ${ok}/${todo.length}; ${moved} of ${todo.length} change a gate line or read line of the control`);
process.exit(ok === todo.length ? 0 : 1);
