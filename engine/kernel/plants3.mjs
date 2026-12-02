// S1 plants (SCAFFOLD.md §11): each edit is made to a copy of src/, the kernel is rebuilt, gate3.mjs is run,
// and the red set is checked: the FIRST-named gate must be red, and no gate outside the list may be.
// node plants3.mjs        (Y3 is the browser gate and is not run here)
import fs from 'node:fs'; import {execFileSync, spawnSync} from 'node:child_process';
const HOLON = `  (call $w3_write_instance
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.sqrt (call $w3_m2 (i32.const 0)))
    (f64.sqrt (call $w3_m2 (i32.const 1)))
    (f64.sqrt (call $w3_m2 (i32.const 2)))
    (f64.convert_i32_s (call $w3_reach))
    (i32.const 255)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=136 (i32.const 0)) (i32.const 1))))`;
const STEP = (a,b,c,d,e)=>`  (call $w3_sub${a[0]} (i32.const ${a[1]}))
  (call $w3_sub${b[0]} (i32.const ${b[1]}))
  (call $w3_sub${c[0]} (i32.const ${c[1]}))
  (call $w3_sub${d[0]} (i32.const ${d[1]}))
  (call $w3_sub${e[0]} (i32.const ${e[1]}))`;
const GOOD = STEP([1,1],[2,1],[3,2],[2,1],[1,1]);
const plants = [
  ['order_12312', ['J1','J4','J5','Y2'], [['60_walk3.wat', GOOD, STEP([1,1],[2,1],[3,2],[1,1],[2,1])]]],
  ['sigma2_sign', ['J1','J4','J5','Y2'], [['60_walk3.wat', '(f64.mul (f64.const 0.5) (f64.sub (local.get $qim) (local.get $pim)))', '(f64.mul (f64.const 0.5) (f64.sub (local.get $pim) (local.get $qim)))']]],
  ['s3_one_float', ['Y2','J1','J4','J5'], [['60_walk3.wat', GOOD, STEP([1,1],[2,1],[3,1],[2,1],[1,1])]]],
  ['half_dropped', ['J2','J1','J4','J5','Y2'], [['60_walk3.wat', '(f64.mul (f64.const 0.5) (f64.add (local.get $t1) (local.get $t2)))', '(f64.mul (f64.const 1.0) (f64.add (local.get $t1) (local.get $t2)))']]],
  ['v_one_bit', ['J3','J4','J5'], [['61_table3.wat', /i64\.const 0x([0-9a-f]{15})([0-9a-f])/, (m,a,b)=>`i64.const 0x${a}${(parseInt(b,16)^1).toString(16)}`]]],
  ['coarse_no_4', ['J4','J3','J5'], [['70_acuity3.wat', '(f64.mul (f64.const 4.0) (f64.reinterpret_i64 (global.get $V3_BITS)))', '(f64.mul (f64.const 1.0) (f64.reinterpret_i64 (global.get $V3_BITS)))']]],
  ['bank_not_restored', ['J5'], [['70_acuity3.wat', '  (call $w3_copy (global.get $CELLS3) (global.get $BANK3))\n', '']]],
  ['coarsen_unposted', ['J5'], [['70_acuity3.wat', '(call $w3_post (i32.const 1) (local.get $q))', '(drop (local.get $q))']]],
  ['holon_first', ['J6','J1','J5','J4'], [['70_acuity3.wat', '\n  ;; the holon, always, last: kind 7 (Sphere), tag 1, flags = 1 | state3 << 1\n'+HOLON+')', ')'],
                                       ['70_acuity3.wat', '  (i32.store offset=160 (i32.const 0) (i32.const 0))\n  (if (i32.eqz (i32.load offset=136 (i32.const 0)))\n    (then\n      ;; the fine pass', '  (i32.store offset=160 (i32.const 0) (i32.const 0))\n'+HOLON+'\n  (if (i32.eqz (i32.load offset=136 (i32.const 0)))\n    (then\n      ;; the fine pass']]],
  ['exact_unwidened', ['Y1'], [['80_exact3.wat', '(local.set $s (i64.add (local.get $s) (i64.mul (local.get $v) (local.get $v))))', '(local.set $s (i64.add (local.get $s) (i64.extend_i32_s (i32.mul (i32.wrap_i64 (local.get $v)) (i32.wrap_i64 (local.get $v))))))']]],
  ['exact_sigma2_sign', ['Y2','Y1'], [['80_exact3.wat', '(i32.store offset=8 (local.get $po) (i32.sub (local.get $bi) (local.get $ai)))', '(i32.store offset=8 (local.get $po) (i32.sub (local.get $ai) (local.get $bi)))']]],
];
let ok = 0;
for (const [name, red, edits] of plants) {
  const dir = `build/plant3_${name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  for (const f of fs.readdirSync('src')) fs.copyFileSync(`src/${f}`, `${dir}/${f}`);
  for (const [f, o, n] of edits) { const p=`${dir}/${f}`; const s=fs.readFileSync(p,'utf8');
    const hit = o instanceof RegExp ? o.test(s) : s.includes(o); if(!hit){console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1);}
    fs.writeFileSync(p, s.replace(o, n)); }
  execFileSync('./build.sh',[dir,`${dir}/kernel.wasm`],{stdio:'pipe'});
  const out = spawnSync('node',['gate3.mjs',`${dir}/kernel.wasm`],{encoding:'utf8'}).stdout;
  const failed = [...out.matchAll(/^([JY]\d) [^:]*: FAIL/gm)].map(m=>m[1]);
  const good = failed.includes(red[0]) && failed.every(g=>red.includes(g));
  if (good) ok++;
  console.log(`${good?'CAUGHT':'WRONG '} ${name}: red ${failed.join(',')||'none'} (named ${red[0]}; allowed ${red.join(',')})`);
}
console.log(`S1 plants: ${ok}/${plants.length}`);
process.exit(ok===plants.length?0:1);
