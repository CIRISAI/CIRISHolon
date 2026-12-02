// S2 plants (SCAFFOLD.md §12): each edit is made to a copy of src/, the kernel is rebuilt, gate2.mjs is run,
// and the red set is checked: the FIRST-named gate must be red, and no gate outside the list may be.
import fs from 'node:fs'; import {execFileSync, spawnSync} from 'node:child_process';
const HOLON = `  (call $g_write
    (f64.const 0.0)
    (f64.const 2.0) (f64.const 2.0) (f64.const 2.0)
    (call $g_energy) (call $g_casimir)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=200 (i32.const 0)) (i32.const 1))))`;
const L='90_links2.wat', CLOSED='(f64.le (f64.abs (call $g_expect (i32.const 1))) (f64.const 1e-9))';
const plants = [
  ['closure_removed', ['G6'], [[L, CLOSED, '(i32.const 1)']]],
  ['closure_reads_energy', ['G5','G4'], [[L, CLOSED, '(f64.le (f64.abs (call $g_expect (i32.const 0))) (f64.const 1e-9))']]],
  ['row_sum_reversed', ['G1','G5','G6','G4'], [
    [L, '(local.set $u (i32.add (global.get $PROP2) (i32.mul (local.get $s) (i32.const 576))))\n      (local.set $p (global.get $STATE2))',
        '(local.set $u (i32.add (i32.add (global.get $PROP2) (i32.mul (local.get $s) (i32.const 576))) (i32.const 560)))\n      (local.set $p (i32.add (global.get $STATE2) (i32.const 560)))'],
    [L, '(local.set $u (i32.add (local.get $u) (i32.const 16)))\n          (local.set $p (i32.add (local.get $p) (i32.const 16)))',
        '(local.set $u (i32.sub (local.get $u) (i32.const 16)))\n          (local.set $p (i32.sub (local.get $p) (i32.const 16)))']]],
  ['pair_no_factor_2', ['G1','G2','G4','G5','G6'], [[L, '(f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $r)))', '(f64.mul (f64.const 1.0) (f64.load offset=8 (local.get $r)))']]],
  ['prop_one_bit', ['G3','G1','G5','G6'], [['91_table2.wat', '(data (i32.const 0x1E10000) "\\fc', '(data (i32.const 0x1E10000) "\\fd']]],
  ['energy_not_banked', ['G4','G5'], [[L, '(f64.store offset=232 (i32.const 0) (local.get $e))', '(drop (local.get $e))']]],
  ['bank_not_restored', ['G5','G4'], [[L, '  (call $g_copy (global.get $STATE2) (global.get $BANK2))\n', '']]],
  ['refusal_goes_coarse', ['G6'], [[L, '      (return (i32.const 0))))\n  (local.set $e (call $g_expect (i32.const 0)))', '      (i32.store offset=200 (i32.const 0) (i32.const 1))\n      (return (i32.const 0))))\n  (local.set $e (call $g_expect (i32.const 0)))']]],
  ['holon_first', ['G7','G1','G5','G6'], [
    [L, '\n  ;; the holon, always, last: kind 7, tag 1, flags = 1 | state2 << 1\n'+HOLON+')', ')'],
    [L, '  (i32.store offset=224 (i32.const 0) (i32.const 0))\n  (if (i32.eqz (i32.load offset=200 (i32.const 0)))\n    (then\n      (local.set $n (i32.const 0))\n      (block $sd', '  (i32.store offset=224 (i32.const 0) (i32.const 0))\n'+HOLON+'\n  (if (i32.eqz (i32.load offset=200 (i32.const 0)))\n    (then\n      (local.set $n (i32.const 0))\n      (block $sd']]],
];
let ok = 0;
for (const [name, red, edits] of plants) {
  const dir = `build/plant2_${name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  for (const f of fs.readdirSync('src')) fs.copyFileSync(`src/${f}`, `${dir}/${f}`);
  for (const [f, o, n] of edits) { const p=`${dir}/${f}`; const s=fs.readFileSync(p,'utf8');
    if(!s.includes(o)){console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1);}
    fs.writeFileSync(p, s.replace(o, n)); }
  execFileSync('./build.sh',[dir,`${dir}/kernel.wasm`],{stdio:'pipe'});
  const out = spawnSync('node',['gate2.mjs',`${dir}/kernel.wasm`],{encoding:'utf8'}).stdout;
  const failed = [...out.matchAll(/^(G\d) [^:]*: FAIL/gm)].map(m=>m[1]);
  const good = failed.includes(red[0]) && failed.every(g=>red.includes(g));
  if (good) ok++;
  console.log(`${good?'CAUGHT':'WRONG '} ${name}: red ${failed.join(',')||'none'} (named ${red[0]}; allowed ${red.join(',')})`);
}
console.log(`S2 plants: ${ok}/${plants.length}`);
process.exit(ok===plants.length?0:1);
