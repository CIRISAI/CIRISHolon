// SPEC_TS section 10: the kernel's plants. Each edit is made to a copy of src/, the kernel is rebuilt, gatets.mjs is run on
// the plant's carrier scripts (and, where the plant names TSG4, gatets_ref's part 4 on the planted kernel's records), and the
// named gates must be red.
// usage: node plantsts.mjs <tables_dir> [--only TP1,TP2,...] [--ref <gatets_ref binary>] [--recs <referee records dir>]
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
process.chdir(here);
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const tdir = argv[0];
const only = opt('--only', null)?.split(',');
const refBin = opt('--ref', null);
const recs = opt('--recs', null);
const E = 'e0_two_sector.wat', M = '00_memory.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };

// [name, gates that must be red, carrier scripts, edits]
const plants = [
  ['TP1', ['TSG1'], 'sector,net', [
    [E, sub('    (if (i32.ne (local.get $order) (i32.const 1))\n      (then\n        (call $ts_travel',
            '    (if (i32.eqz (local.get $order))\n      (then\n        (call $ts_travel')],
    [E, sub('    (if (i32.eq (local.get $order) (i32.const 1))\n      (then\n        (call $ts_travel (local.get $y0) (local.get $y2) (local.get $om) (local.get $sv))\n        (local.set $y2) (local.set $y0)\n        (local.set $src (f64.add (local.get $src) (local.get $sv)))\n        (local.set $inj (f64.add (local.get $inj) (local.get $sv)))))\n    (local.set $k (i32.add (local.get $k) (i32.const 1)))\n    (br $frames)))\n  (drop (call $ts_out_y',
            '    (if (i32.ge_u (local.get $order) (i32.const 1))\n      (then\n        (call $ts_travel (local.get $y0) (local.get $y2) (local.get $om) (local.get $sv))\n        (local.set $y2) (local.set $y0)\n        (local.set $src (f64.add (local.get $src) (local.get $sv)))\n        (local.set $inj (f64.add (local.get $inj) (local.get $sv)))))\n    (local.set $k (i32.add (local.get $k) (i32.const 1)))\n    (br $frames)))\n  (drop (call $ts_out_y')]]],
  ['TP2', ['TSG1', 'TSG4'], 'sector,net', [
    [E, sub('(call $a_exp (f64.mul (f64.const -0.5) (local.get $om)))))\n', '(call $a_exp (f64.neg (local.get $om)))))\n')]]],
  ['TP7', ['TSG1'], 'sector,net', [
    [E, sub('(select (call $ts_tab (local.get $th) (i32.add (local.get $k) (i32.const 1))) (f64.const 0.0)',
            '(select (call $ts_tab (local.get $th) (i32.add (local.get $k) (i32.const 1))) (call $ts_tab (local.get $th) (local.get $k))')]]],
  ['TP12', ['TSG1', 'TSG4'], 'sector,net', [
    [E, sub('(call $a_exp (f64.neg (local.get $om))))) (local.get $sv))',
            '(call $a_exp (f64.neg (local.get $om))))) (f64.mul (local.get $sv) (f64.const 0x1.00001p+0)))')]]],
  ['TP13a', ['TSG6'], 'refuse', [
    [M, sub('(memory (export "memory") 910 910)', '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 910 910)')]]],
  ['TP13b', ['TSG6'], 'refuse', [
    [E, sub('(func $ts_refuse_i (result i32)', '(func $plant_grow (drop (memory.grow (i32.const 0))))\n(func $ts_refuse_i (result i32)')]]],
  ['TP19', ['TSG1'], 'refuse', [
    [E, sub('  (f64.const -inf))', '  (f64.const 0.0))')]]],
  ['TP24', ['TSG1'], 'refuse', [
    [E, sub('      (i32.store offset=4 (global.get $HEADTS) (i32.const 0))\n      (return (call $ts_refuse_i))))', '      (return (call $ts_refuse_i))))')]]],
  ['TP3', ['TSG1'], 'sixteen', [
    [E, sub('(call $ts_width16 (local.get $th) (i32.add (local.get $k) (i32.mul (i32.const 3) (local.get $b))) (local.get $m))',
            '(call $ts_width16 (local.get $th) (i32.add (local.get $k) (local.get $b)) (local.get $m))')]]],
  ['TP4', ['TSG1'], 'words', [
    [E, sub('(f64.div (local.get $s) (f64.convert_i32_s (local.get $cnt)))', '(f64.div (local.get $s) (f64.convert_i32_s (i32.add (local.get $cnt) (i32.const 1))))')]]],
  ['TP5', ['TSG1'], 'words', [
    [E, sub('          (if (i32.and (i32.shr_u (local.get $mask) (local.get $jj)) (i32.const 1))\n            (then (local.set $s (f64.add (local.get $s)\n              (select (call $ts_tab (local.get $th) (i32.add (local.get $k) (local.get $jj))) (f64.const 0.0)\n                      (i32.lt_u (i32.add (local.get $k) (local.get $jj)) (local.get $m)))))))',
            '          (if (i32.and (i32.shr_u (local.get $mask) (i32.sub (i32.const 15) (local.get $jj))) (i32.const 1))\n            (then (local.set $s (f64.add (local.get $s)\n              (select (call $ts_tab (local.get $th) (i32.add (local.get $k) (i32.sub (i32.const 15) (local.get $jj)))) (f64.const 0.0)\n                      (i32.lt_u (i32.add (local.get $k) (i32.sub (i32.const 15) (local.get $jj))) (local.get $m)))))))')]]],
  ['TP6', ['TSG1', 'TSG5'], 'sector', [
    [E, sub('        (call $cm_conj (local.get $du) (local.get $ua) (i32.const 4))',
            '        (if (i32.eq (local.get $kind) (i32.const 3)) (then (call $cm_scale (local.get $du) (f64.const 1.0) (f64.const 0.0) (local.get $ua) (i32.const 4))) (else (call $cm_conj (local.get $du) (local.get $ua) (i32.const 4))))')]]],
  ['TP22', ['TSG1'], 'sector', [
    [E, sub('      (local.set $half (f64.mul (f64.const 0.5) (f64.add (local.get $y0) (local.get $y1))))\n      (local.set $g (f64.mul (f64.const 0.5) (f64.sub (local.get $y0) (local.get $y1))))',
            '      (local.set $half (f64.mul (f64.const 0.5) (f64.add (local.get $y0) (local.get $y1))))\n      (local.set $g (f64.sub (local.get $y0) (local.get $y1)))')]]],
  ['TP23', ['TSG1'], 'sector', [
    [E, sub('  (f64.add (local.get $y0) (local.get $u2)) (f64.sub (local.get $y1) (local.get $u2)) (f64.add (local.get $y2) (local.get $u0))',
            '  (f64.add (f64.mul (f64.const 0.5) (f64.add (local.get $y0) (local.get $y1))) (local.get $u2)) (f64.sub (local.get $y1) (local.get $u2)) (f64.add (local.get $y2) (local.get $u0))')]]],
];

let ok = 0, n = 0;
for (const [name, red, carrier, edits] of plants) {
  if (only && !only.includes(name)) continue;
  n++;
  const dir = `build/plantts_${name}`;
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync('src')) fs.copyFileSync(`src/${f}`, `${dir}/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`; const s = ed(fs.readFileSync(p, 'utf8'));
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  // an import cannot be instantiated without its module; gatets.mjs reads the import list before instantiating
  execFileSync('./build.sh', [dir, `${dir}/kernel.wasm`], { stdio: 'pipe' });
  const args = ['gatets.mjs', tdir, '--wasm', `${dir}/kernel.wasm`, '--scripts', carrier];
  if (recs) args.push('--ref', recs);
  if (red.includes('TSG4')) args.push('--out', `${dir}/recs`);
  const g = spawnSync('node', args, { encoding: 'utf8' });
  const out = (g.stdout || '') + (g.stderr || '');
  const got = new Set();
  for (const m of out.matchAll(/^GATETS RED: (.*)$/gm)) for (const x of m[1].split('; ')) got.add(x.split(' ')[0]);
  if (/WebAssembly\.(Instance|Module)|LinkError/.test(out) && red.includes('TSG6')) got.add('TSG6');
  if (red.includes('TSG4') && refBin) {
    const r = spawnSync(refBin, [tdir, `4=${dir}/recs`], { encoding: 'utf8' });
    const o4 = r.stdout || '';
    if (/GATETS_REF RED: .*TSG4/.test(o4)) got.add('TSG4');
    console.log(o4.split('\n').filter((l) => l.startsWith('TSG4')).map((l) => '    ' + l).join('\n'));
  }
  const caught = red.every((x) => got.has(x));
  if (caught) ok++;
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${name}: red ${[...got].join(',') || 'none'} (must be red: ${red.join(',')})`);
  console.log(out.split('\n').filter((l) => /DIFFERS|RED|hold;|TSG6|LinkError/.test(l)).slice(0, 6).map((l) => '    ' + l).join('\n'));
}
console.log(`TS plants: ${ok}/${n} caught`);
process.exit(ok === n ? 0 : 1);
