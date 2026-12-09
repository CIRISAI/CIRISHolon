// S4 plants (SCAFFOLD.md section 14): each edit is made to a copy of src/, the kernel is rebuilt, gate4.mjs is run,
// and the red set is checked: the FIRST-named gate must be red, and no gate outside the list may be.
// A gate line that says "(not run" is a consequence of a missing instance, not a reading, and is not counted red.
import fs from 'node:fs'; import {execFileSync, spawnSync} from 'node:child_process';
const A='97_atom4.wat', T='98_table4.wat', M='00_memory.wat';
const esc=(t)=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const ws=(str)=>new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'),'g');
const once=(s,r)=>{ const m=s.match(r); return m?m.length:0; };
const sub=(o,n)=>s=>{ const k=s.split(o).length-1; if(k!==1) return k; return s.replace(o,()=>n); };
const re=(str,n)=>s=>{ const r=ws(str); const k=once(s,r); if(k!==1) return k; return s.replace(r,()=>n); };
const flipByte=(k)=>s=>{ const q=s.indexOf('"'); if(q<0) return 0; const i=q+1+3*k; if(s[i]!=='\\') return 0;
  const b=(parseInt(s.slice(i+1,i+3),16)^1).toString(16).padStart(2,'0'); return s.slice(0,i+1)+b+s.slice(i+3); };

// the reaction on a coarse atom of a fine-coarse pair: guarded
const QI = `(f64.store (local.get $qi) (f64.add (f64.load (local.get $qi)) (local.get $fx)))
 (f64.store offset=8 (local.get $qi) (f64.add (f64.load offset=8 (local.get $qi)) (local.get $fy)))
 (f64.store offset=16 (local.get $qi) (f64.add (f64.load offset=16 (local.get $qi)) (local.get $fz)))`;
const QJ = `(f64.store (local.get $qj) (f64.sub (f64.load (local.get $qj)) (local.get $fx)))
 (f64.store offset=8 (local.get $qj) (f64.sub (f64.load offset=8 (local.get $qj)) (local.get $fy)))
 (f64.store offset=16 (local.get $qj) (f64.sub (f64.load offset=16 (local.get $qj)) (local.get $fz)))`;
const crs = (a,b)=>`(i32.eqz (i32.and (i32.and (local.get $fr) (i32.load (call $a_fl (local.get $${a})))) (i32.eqz (i32.load (call $a_fl (local.get $${b}))))))`;
const guard = (src,a,b)=>`(if ${crs(a,b)} (then ${src}))`;
const guard2 = (src,a,b)=>`(if ${crs(a,b)} (then ${src}))`;

const plants = [
  ['dt_never_refined', ['A3','A1','A5','A4','A7'], [[A, sub('(if (f64.gt (local.get $om) (f64.const 0.0))', '(if (f64.lt (local.get $om) (f64.const 0.0))')]]],
  ['min_image_ties_to_even', ['A1','A3'], [[A, sub('(f64.sub (local.get $d) (f64.mul (f64.load offset=344 (i32.const 0)) (local.get $rq))))',
    '(local.set $rq (f64.nearest (local.get $q)))\n  (f64.sub (local.get $d) (f64.mul (f64.load offset=344 (i32.const 0)) (local.get $rq))))')]]],
  ['exp_without_c5', ['A2','A1','A3'], [[A, re('(f64.add (f64.load offset=40 (global.get $EXP4)) (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4))))',
    '(f64.load offset=40 (global.get $EXP4))')]]],
  ['slope_regrouped', ['A1','A3'], [[A, re('(f64.div (f64.add (f64.mul (local.get $g00) (local.get $e0)) (f64.mul (local.get $g01) (local.get $e1))) (local.get $h))',
    '(f64.add (f64.div (f64.mul (local.get $g00) (local.get $e0)) (local.get $h)) (f64.div (f64.mul (local.get $g01) (local.get $e1)) (local.get $h)))')]]],
  ['reaction_dropped_on_coarse_side', ['A4','A1','A3'], [
    [A, re(QI, guard(QI,'i','j'))], [A, re(QJ, guard2(QJ,'j','i'))]]],
  ['coarsening_not_posted_nor_worked', ['A6','A1','A3','A4'], [
    [A, re('(f64.store offset=432 (i32.const 0) (f64.add (f64.load offset=432 (i32.const 0)) (local.get $de)))',
      '(if (i32.eqz (local.get $tc)) (then (f64.store offset=432 (i32.const 0) (f64.add (f64.load offset=432 (i32.const 0)) (local.get $de)))))')],
    [A, re('(call $a_post (i64.load offset=352 (i32.const 0)) (local.get $dir) (local.get $de) (f64.convert_i32_u (i32.add (local.get $tc) (local.get $tf))))',
      '(if (i32.eqz (local.get $tc)) (then (call $a_post (i64.load offset=352 (i32.const 0)) (local.get $dir) (local.get $de) (f64.convert_i32_u (i32.add (local.get $tc) (local.get $tf))))))')]]],
  ['out_pair_counted_fine', ['A3','A1','A6'], [[A, re('(local.set $peout (f64.add (local.get $peout) (call $a_U (local.get $r))))',
    '(local.set $peout (f64.add (local.get $peout) (call $a_U (local.get $r))))\n (i64.store offset=440 (i32.const 0) (i64.add (i64.load offset=440 (i32.const 0)) (i64.const 1)))\n (i64.store offset=448 (i32.const 0) (i64.sub (i64.load offset=448 (i32.const 0)) (i64.const 1)))')]]],
  ['straddle_rule_removed', ['A6','A1','A7','A5'], [
    [A, sub('(if (i32.ne (local.get $f0) (local.get $f1))', '(if (i32.const 0)')],
    [A, sub('(if (i32.or (local.get $f0) (local.get $f1))', '(if (i32.const 0)')]]],
  ['init_matches_z_alone', ['A6','A1'], [[A, re('(i32.and (i32.eq (i32.load (local.get $row)) (local.get $z)) (i32.eq (i32.load offset=4 (local.get $row)) (local.get $a)))',
    '(i32.eq (i32.load (local.get $row)) (local.get $z))')]]],
  ['refine_without_restoring_bank', ['A6','A1'], [
    [A, re('(f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (f64.load (local.get $rv))))', '(nop)')],
    [A, re('(f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (f64.load offset=8 (local.get $rv))))', '(nop)')],
    [A, re('(f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (f64.load offset=16 (local.get $rv))))', '(nop)')]]],
  ['two_tagged_marks_per_row', ['A7','A1'], [[A, sub('(br_if $c (i32.lt_s (local.get $code) (i32.const 0)))',
    '(if (i32.lt_s (local.get $code) (i32.const 0)) (then (local.set $code (i32.const 0))))')]]],
  ['curve_knot_e98_last_bit', ['A2','A1','A3','A5'], [[T, flipByte(2176+8*98)]]],
  ['one_math_import', ['A8'], [[M, sub('(memory (export "memory") 1206 1206)', '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 1206 1206)')]]],
  ['skip_pairs_accumulated_still_skipped', ['A1','A3','A4'], [[A, sub('(local.set $acc (i32.const 0))', '(local.set $acc (i32.eqz (local.get $was)))')]]],
  ['declared_bit_cleared_on_slot0_marks', ['A7','A1'], [[A, sub('(local.set $dcl (i32.and (i32.load offset=4 (call $a_slot)) (i32.const 1)))', '(local.set $dcl (i32.const 0))')]]],
];
let ok = 0;
for (const [name, red, edits] of plants) {
  const dir = `build/plant4_${name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  for (const f of fs.readdirSync('src')) fs.copyFileSync(`src/${f}`, `${dir}/${f}`);
  for (const [f, ed] of edits) { const p=`${dir}/${f}`; const s=ed(fs.readFileSync(p,'utf8'));
    if(s===0){console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1);}
    if(typeof s==='number'){console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1);}
    fs.writeFileSync(p, s); }
  execFileSync('./build.sh',[dir,`${dir}/kernel.wasm`],{stdio:'pipe'});
  const out = spawnSync('node',['gate4.mjs',`${dir}/kernel.wasm`],{encoding:'utf8'}).stdout;
  const failed = [...out.matchAll(/^(A\d) [^\n]*?: FAIL(?! \(not run)/gm)].map(m=>m[1]);
  const good = failed.includes(red[0]) && failed.every(g=>red.includes(g));
  if (good) ok++;
  console.log(`${good?'CAUGHT':'WRONG '} ${name}: red ${failed.join(',')||'none'} (named ${red[0]}; allowed ${red.join(',')})`);
}
console.log(`S4 plants: ${ok}/${plants.length}`);
process.exit(ok===plants.length?0:1);
