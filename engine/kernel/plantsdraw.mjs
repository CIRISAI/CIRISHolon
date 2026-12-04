// The draw-ABI plants (DRAW_ABI.md section 7, P1..P26). Each plant is made to a copy of src/ (build/plantdraw_<id>/), as ONE
// whitespace-tolerant exact-string edit that must match exactly once, the kernel is rebuilt with build.sh, gatedraw.mjs is run
// against it, and the plant is CAUGHT iff the gate exits non-zero AND every gate in its `red` list printed FAIL AND every gate in
// its `green` list printed no FAIL (the contract's two columns). The unplanted control copy runs first, with the whole gate set
// including DG5, and must be GREEN. usage: node plantsdraw.mjs [P1,P7,...]    (no argument: every plant)
// A plant whose anchor is still null is reported UNFILLED and makes the run fail: the lead fills the strings from b8_draw.wat.
import fs from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
const here = dirname(fileURLToPath(import.meta.url));
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

const DRAW = 'b8_draw.wat';
// ============================ ANCHORS: THE LEAD FILLS THESE FROM THE FRAGMENT =================================
// Every entry: file (a fragment in src/), anchor (exact text, whitespace-tolerant, must occur once), repl (its replacement),
// rule (the contract line it targets), desc (the edit in one line). `null` = not yet filled.
const A = {
  P1:  { file: DRAW, rule: 'R4 / DG3: row order', desc: 'swap DRAWTAB rows 0 and 1 after the build ($draw_end, or the end of w3_draw_build), S1 fine (Box row, Sphere row)', anchor: "(func $draw_end)", repl: "(func $draw_end\n  (local $t i64)\n  (if (i32.ge_u (global.get $DRAW_ROWS) (i32.const 2))\n    (then\n      (local.set $t (i64.load (global.get $DRAWTAB)))\n      (i64.store (global.get $DRAWTAB) (i64.load offset=24 (global.get $DRAWTAB)))\n      (i64.store offset=24 (global.get $DRAWTAB) (local.get $t))\n      (local.set $t (i64.load offset=8 (global.get $DRAWTAB)))\n      (i64.store offset=8 (global.get $DRAWTAB) (i64.load offset=32 (global.get $DRAWTAB)))\n      (i64.store offset=32 (global.get $DRAWTAB) (local.get $t))\n      (local.set $t (i64.load offset=16 (global.get $DRAWTAB)))\n      (i64.store offset=16 (global.get $DRAWTAB) (i64.load offset=40 (global.get $DRAWTAB)))\n      (i64.store offset=40 (global.get $DRAWTAB) (local.get $t)))))" },
  P2:  { file: DRAW, rule: 'section 2 pass 3: 52-byte copy', desc: 'drop the last i32 load/store of the 52-byte record copy in $draw_tile pass 3 (48 bytes copied)', anchor: "(i32.store offset=48 (local.get $dst) (i32.load offset=48 (local.get $rec)))", repl: "(nop)" },
  P3:  { file: DRAW, rule: 'R4: records keep source order within a row', desc: 'pass 3 fills each kind range from its end (fill counts down from count-1): unstable; S2 fine shows it', anchor: "(i32.add (i32.load offset=0x80 (local.get $a)) (i32.load offset=0x100 (local.get $a)))", repl: "(i32.add (i32.load offset=0x80 (local.get $a)) (i32.sub (i32.sub (i32.load (local.get $a)) (i32.const 1)) (i32.load offset=0x100 (local.get $a))))" },
  P4:  { file: DRAW, rule: 'R / DG4: no memory.grow', desc: '(drop (memory.grow (i32.const 1))) as the first form of $draw_begin (compiles; grow returns -1 because min = max)', anchor: "(func $draw_begin (param $t_total i32)", repl: "(func $draw_begin (param $t_total i32)\n  (drop (memory.grow (i32.const 1)))" },
  P5:  { file: DRAW, rule: 'R7: tile id 0x4B01', desc: 'tile id +1 in w3_draw_build ($draw_tile call: 0x4B01 -> 0x4B02)', anchor: "(i64.const 0x4B01)", repl: "(i64.const 0x4B02)" },
  P6:  { file: DRAW, rule: 'R8 $draw_admit: tagged vs untagged', desc: '$draw_admit treats every tagged record as untagged (the tag test (tag != 0) forced false)', anchor: "(local.set $tagged (i32.ne (local.get $tag) (i32.const 0)))", repl: "(local.set $tagged (i32.const 0))" },
  P7:  { file: DRAW, rule: 'R3: row count', desc: 'one row\'s count +1 in $draw_row (or pass 2) so the table disagrees with the records', anchor: "(i32.store offset=12 (local.get $p) (local.get $count))", repl: "(i32.store offset=12 (local.get $p) (i32.add (local.get $count) (i32.eqz (global.get $DRAW_ROWS))))" },
  P8:  { file: '70_acuity3.wat', rule: 'DG5: native bytes unchanged', desc: '$w3_write_instance alpha 255 -> 254 (a native edit; the anchor is in 70_acuity3.wat near line 83)', anchor: "(i32.store8 offset=43 (local.get $p) (local.get $alpha))", repl: "(i32.store8 offset=43 (local.get $p) (i32.and (local.get $alpha) (i32.const 254)))" },
  P9:  { file: DRAW, rule: 'R5: tile folded as 8 bytes', desc: 'draw_digest folds `tile` as 4 bytes (the 8-byte loop count 8 -> 4)', anchor: "(local.set $h (call $draw_fnv (local.get $h) (local.get $row) (i32.const 8)))", repl: "(local.set $h (call $draw_fnv (local.get $h) (local.get $row) (i32.const 4)))" },
  P10: { file: DRAW, rule: 'R3: first is a record index, prefix sums', desc: 'the second row\'s `first` +1 (pass 2 start computed one too high from the second row on)', anchor: "(i32.store offset=8 (local.get $p) (local.get $first))", repl: "(i32.store offset=8 (local.get $p) (i32.add (local.get $first) (i32.eq (global.get $DRAW_ROWS) (i32.const 1))))" },
  P11: { host: true, rule: 'section 5: build first', desc: 'a HOST-script edit, not a module edit: gatedraw.mjs --skip-build makes the DG7 host skip <p>_draw_build after a frame', anchor: null, repl: null },
  P12: { file: DRAW, rule: 'R3: no count-0 row', desc: 'pass 2 writes a row when cnt >= 0 instead of cnt > 0 (a count-0 row appears)', anchor: "(if (i32.gt_u (local.get $c) (i32.const 0))", repl: "(if (i32.ge_u (local.get $c) (i32.const 0))" },
  P13: { file: DRAW, rule: 'section 3: S2 native region', desc: 'g_draw_build reads MARKS3 (0x1900000) instead of MARKS2 (0x1E00C00)', anchor: "(call $draw_copy_build (global.get $MARKS2)", repl: "(call $draw_copy_build (global.get $MARKS3)" },
  P14: { file: '00_memory.wat', rule: 'DG6: zero imports', desc: '(import "Math" "sin" (func $draw_junk (param f64) (result f64))) inserted as the first item of the module, before the memory line of 00_memory.wat (an import must precede every definition)', anchor: "(memory (export \"memory\") 550 550)", repl: "(import \"Math\" \"sin\" (func $draw_junk (param f64) (result f64)))\n(memory (export \"memory\") 550 550)" },
  P15: { file: DRAW, rule: 'R3: pinned byte', desc: 'the row\'s pinned byte written 0 on the pinned (holon) row, S1 coarse', anchor: "(i32.shl (i32.and (local.get $pinned) (i32.const 255)) (i32.const 24))", repl: "(i32.const 0)" },
  P16: { file: DRAW, rule: 'R3: coarse byte', desc: 'the row\'s coarse byte inverted (xor 1), S1 coarse', anchor: "(i32.store offset=20 (local.get $p) (i32.and (local.get $coarse) (i32.const 255)))", repl: "(i32.store offset=20 (local.get $p) (i32.xor (i32.and (local.get $coarse) (i32.const 255)) (i32.const 1)))" },
  P17: { file: DRAW, rule: 'R9: bad kind skipped before the cap test', desc: 'the kind-skip test (kind outside 1..10) removed from $draw_admit; DG8b\'s poke (kind 13) then lands in scratch cell 26', anchor: "(if (i32.ge_u (i32.sub (local.get $kind) (i32.const 1)) (i32.const 10))\n    (then\n      (global.set $DRAW_SKIPPED (i32.add (global.get $DRAW_SKIPPED) (i32.const 1)))\n      (return (i32.const 0))))", repl: "(nop)" },
  P18: { file: DRAW, rule: 'R8: the cap is per build', desc: '$draw_tile resets $DRAW_TAKEN to 0 at its start', anchor: "(local.set $coarse (i32.ne (local.get $coarse) (i32.const 0)))", repl: "(local.set $coarse (i32.ne (local.get $coarse) (i32.const 0)))\n  (global.set $DRAW_TAKEN (i32.const 0))" },
  P19: { file: DRAW, rule: 'R10: non-finite test', desc: 'the (x - x != 0) test removed from $draw_put (both NaN and inf pass through)', anchor: "(if (f32.ne (f32.sub (local.get $d) (local.get $d)) (f32.const 0.0))", repl: "(if (i32.const 0)" },
  P20: { file: DRAW, rule: 'R8: draw_set_cap clamp', desc: 'draw_set_cap unclamped: the upper bound test (n <= 65536) removed', anchor: "(i32.and (i32.ge_s (local.get $n) (i32.const 1)) (i32.le_s (local.get $n) (i32.const 65536)))", repl: "(i32.ge_s (local.get $n) (i32.const 1))" },
  P21: { file: DRAW, rule: 'R10: test the f32 after demotion', desc: 'the non-finite test applied to the f64 BEFORE demotion (1e300 passes the f64 test, demotes to +inf)', anchor: "(if (f32.ne (f32.sub (local.get $d) (local.get $d)) (f32.const 0.0))", repl: "(if (f64.ne (f64.sub (local.get $v) (local.get $v)) (f64.const 0.0))" },
  P22: { file: DRAW, rule: 'R8: cap test is strict', desc: '$draw_admit\'s cap test `<` replaced by `<=` (i32.lt_u -> i32.le_u on the taken-vs-cap comparison)', anchor: "(if (local.get $tagged)\n    (then (local.set $ok (i32.lt_s (global.get $DRAW_TAKEN) (global.get $DRAW_CAP))))\n    (else (local.set $ok\n      (i32.lt_s (i32.add (global.get $DRAW_TAKEN) (global.get $DRAW_T)) (global.get $DRAW_CAP)))))", repl: "(if (local.get $tagged)\n    (then (local.set $ok (i32.le_s (global.get $DRAW_TAKEN) (global.get $DRAW_CAP))))\n    (else (local.set $ok\n      (i32.le_s (i32.add (global.get $DRAW_TAKEN) (global.get $DRAW_T)) (global.get $DRAW_CAP)))))" },
  P23: { file: DRAW, rule: 'section 2: draw_test_two_tiles overlap check', desc: 'the overlap test removed from draw_test_two_tiles (the -1 return for [src, src+52n) meeting [DRAWBUF, DRAWTAB+0x800))', anchor: "(if (i32.or (call $draw_srcbad (local.get $src0) (local.get $n0))\n              (call $draw_srcbad (local.get $src1) (local.get $n1)))", repl: "(if (i32.const 0)" },
  P24: { file: DRAW, rule: 'R8 / pass 1: restore of $DRAW_DROPPED', desc: 'pass 1\'s restore of $DRAW_DROPPED removed', anchor: "(global.set $DRAW_DROPPED (local.get $sDrop))", repl: "(nop)" },
  P25: { file: DRAW, rule: 'R8 / pass 1: restore of $DRAW_SKIPPED', desc: 'pass 1\'s restore of $DRAW_SKIPPED removed', anchor: "(global.set $DRAW_SKIPPED (local.get $sSkip))", repl: "(nop)" },
  P26: { file: DRAW, rule: 'section 2: refusal sets count and rows to 0 before -1', desc: 'the refusal path of draw_test_two_tiles leaves $DRAW_COUNT and $DRAW_ROWS unset', anchor: "(global.set $DRAW_COUNT (i32.const 0))\n      (global.set $DRAW_ROWS (i32.const 0))\n      (return (i32.const -1))", repl: "(return (i32.const -1))" },
};
// ============================ THE CONTRACT'S TABLE (section 7): red and green columns ============================
// gate ids are the leaves printed by gatedraw.mjs; a group name expands: DG4 = DG4a+DG4b, DG8 = DG8a..f, DG9 = DG9i..iv.
const G = { DG4: ['DG4a', 'DG4b'], DG8: ['DG8a', 'DG8b', 'DG8c', 'DG8d', 'DG8e', 'DG8f'], DG9: ['DG9i', 'DG9ii', 'DG9iii', 'DG9iv'], 'DG8a-e': ['DG8a', 'DG8b', 'DG8c', 'DG8d', 'DG8e'] };
const T = {
  P1:  [['DG3', 'DG2'], ['DG1']],
  P2:  [['DG1', 'DG2'], ['DG3']],
  P3:  [['DG1', 'DG2'], ['DG3']],
  P4:  [['DG4b'], ['DG4a']],                       // the byteLength half stays green: min = max, grow returns -1
  P5:  [['DG3', 'DG2'], ['DG1']],
  P6:  [['DG8a', 'DG8d'], ['DG1']],
  P7:  [['DG3', 'DG2'], ['DG1']],
  P8:  [['DG5', 'DG1', 'DG2'], ['DG3']],           // DG1, DG2 on the S1 scripts
  P9:  [['DG2'], ['DG1', 'DG3']],
  P10: [['DG3', 'DG2', 'DG7'], ['DG1']],
  P11: [['DG7'], ['DG1']],
  P12: [['DG3', 'DG2'], ['DG1']],
  P13: [['DG1'], ['DG5']],                         // DG1 on the S2 scripts; the native gates stay green
  P14: [['DG6'], ['DG1']],                         // green because the gate's shim is built from the module's own imports
  P15: [['DG3'], ['DG1', 'DG2']],
  P16: [['DG3'], ['DG1', 'DG2']],
  P17: [['DG8b', 'DG1'], ['DG3']],                 // DG1 here is gatedraw's byte check inside DG8b (see the reply: the scripts have no bad kind)
  P18: [['DG8d'], ['DG1']],
  P19: [['DG9ii', 'DG9iii'], ['DG1']],
  P20: [['DG8a'], ['DG1']],
  P21: [['DG9iii'], ['DG9i', 'DG9ii']],
  P22: [['DG8e', 'DG8a'], ['DG1']],
  P23: [['DG8f'], ['DG8a-e']],
  P24: [['DG8a', 'DG8d', 'DG8e'], ['DG1', 'DG2', 'DG3']],
  P25: [['DG8b'], ['DG1', 'DG8a']],
  P26: [['DG8f'], ['DG8a-e']],
};
const expand = (l) => l.flatMap((g) => G[g] ?? [g]);

function copySrc(dir) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
}
// build, then run the gate; a plant that makes a loop non-terminating is stopped by the timeout and counted caught with that said
function buildRun(dir, tag, gateArgs, timeoutMs) {
  const wasm = join(dir, `${tag}.wasm`);
  try { execFileSync(join(here, 'build.sh'), [dir, wasm], { stdio: 'pipe' }); }
  catch (e) { return { status: 99, out: `BUILD FAILED: ${(e.stderr || e.message).toString().slice(0, 400)}`, built: false }; }
  const r = spawnSync('node', [join(here, 'gatedraw.mjs'), '--wasm', wasm, ...gateArgs], { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26 });
  const timedOut = r.status === null;
  return { status: timedOut ? 124 : r.status, out: (r.stdout || '') + (r.stderr || '') + (timedOut ? `\nTIMEOUT: the gate did not finish in ${timeoutMs / 1000} s (a non-terminating build counts as caught)\n` : ''), built: true, timedOut };
}
const parse = (out) => { const red = new Set(), seen = new Set(); for (const l of out.split('\n')) { const m = l.match(/^(DG\d+[a-z]*) (ok|FAIL)\b/); if (m) { seen.add(m[1]); if (m[2] === 'FAIL') red.add(m[1]); } } return { red, seen }; };

// pre-check: every anchor must match exactly once in its fragment, BEFORE anything is built; else fail loudly, naming the plant
{
  let bad = 0;
  for (const [name, a] of Object.entries(A)) {
    if (a.host) continue;
    if (a.anchor === null || a.repl === null) { console.log(`${name}: ANCHOR NOT FILLED`); bad++; continue; }
    const k = (fs.readFileSync(join(here, 'src', a.file), 'utf8').match(ws(a.anchor)) || []).length;
    if (k !== 1) { console.log(`${name}: ANCHOR MATCHES ${k} TIMES in src/${a.file} (need exactly 1): ${a.anchor.slice(0, 80)}`); bad++; }
  }
  if (bad) { console.log(`${bad} anchors do not match exactly once; nothing was built`); process.exit(1); }
  console.log(`anchors: ${Object.values(A).filter((a) => !a.host).length} each match exactly once`);
}
// the control: the unplanted copy must be green on the WHOLE gate (DG5 included)
{
  const dir = join(here, 'build', 'plantdraw_control'); copySrc(dir);
  const c = buildRun(dir, 'plantdraw_control', [], 3600000);
  if (c.status !== 0) { console.log('CONTROL RED: the unplanted copy fails gatedraw.mjs; plants not run\n' + c.out); process.exit(1); }
  console.log('control GREEN (unplanted copy passes gatedraw.mjs, DG5 included)');
}
const only = process.argv[2] ? process.argv[2].split(',') : null;
let caught = 0, run = 0, unfilled = 0;
for (const name of Object.keys(A)) {
  if (only && !only.includes(name)) continue;
  const a = A[name], [redL, greenL] = T[name], red = expand(redL), green = expand(greenL);
  const needDg5 = [...red, ...green].includes('DG5');
  const gateArgs = [...(needDg5 ? [] : ['--no-dg5']), ...(a.host ? ['--skip-build'] : [])];
  const dir = join(here, 'build', `plantdraw_${name}`); copySrc(dir);
  if (!a.host) {
    if (a.anchor === null || a.repl === null) { console.log(`${name} UNFILLED ANCHOR (${a.rule}; ${a.desc})`); unfilled++; continue; }
    const p = join(dir, a.file); const s = edit(a.anchor, a.repl)(fs.readFileSync(p, 'utf8'));
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${a.file} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  run++;
  const r = buildRun(dir, `plantdraw_${name}`, gateArgs, needDg5 ? 3600000 : 600000);
  if (!r.built) { console.log(`${name} BUILD FAILED (a plant must compile): ${r.out}`); continue; }
  const { red: got } = parse(r.out);
  const missRed = red.filter((g) => !got.has(g)), badGreen = green.filter((g) => got.has(g));
  const ok = r.status !== 0 && missRed.length === 0 && badGreen.length === 0;
  if (ok) caught++;
  console.log(`${name} ${ok ? 'caught' : 'NOT CAUGHT'} (${a.desc}; red wanted ${red.join(',')}${missRed.length ? ' MISSING ' + missRed.join(',') : ''}; green wanted ${green.join(',')}${badGreen.length ? ' BUT RED ' + badGreen.join(',') : ''}; actually red: ${[...got].join(', ') || 'none'}${r.timedOut ? '; TIMED OUT' : ''})`);
}
console.log(`draw plants: ${caught}/${run} caught${unfilled ? `, ${unfilled} unfilled anchors` : ''}`);
process.exit(caught === run && unfilled === 0 && (only || run === Object.keys(A).length) ? 0 : 1);
