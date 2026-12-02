// S3 plants (SCAFFOLD.md §13): each edit is made to a copy of src/, the kernel is rebuilt, gate3n.mjs is run,
// and the red set is checked: the FIRST-named gate must be red, and no gate outside the list may be.
import fs from 'node:fs'; import {execFileSync, spawnSync} from 'node:child_process';
const L='95_nucleus3.wat', T='96_table3n.wat';
const sub=(o,n)=>s=>{ if(!s.includes(o)) return null; return s.replace(o,n); };
const re=(r,n)=>s=>{ if(!r.test(s)) return null; return s.replace(r,n); };
const flipByte=(k)=>s=>{ const q=s.indexOf('"'); if(q<0) return null; const i=q+1+3*k; if(s[i]!=='\\') return null;
  const b=(parseInt(s.slice(i+1,i+3),16)^1).toString(16).padStart(2,'0'); return s.slice(0,i+1)+b+s.slice(i+3); };
const plants = [
  ['declared_bit_dropped', ['N6','N1','N4'], [[L, sub('(i32.store8 offset=50 (local.get $p) (i32.const 7))','(i32.store8 offset=50 (local.get $p) (i32.const 3))')]]],
  ['assemble_on_z_alone', ['N4'], [[L, re(/\(i32\.and\s+\(i32\.eq \(i32\.load \(local\.get \$p\)\) \(local\.get \$z\)\)\s+\(i32\.eq \(i32\.load offset=4 \(local\.get \$p\)\) \(local\.get \$a\)\)\)/, '(i32.eq (i32.load (local.get $p)) (local.get $z))')]]],
  ['neutrons_taken_as_a', ['N3','N1','N5'], [[L, re(/\(i32\.sub \(i32\.load offset=4 \(local\.get \$p\)\)\s+\(i32\.load \(local\.get \$p\)\)\)/, '(i32.load offset=4 (local.get $p))')]]],
  ['inside_honoured_silently', ['N4'], [[L, re(/\(i32\.store offset=260 \(i32\.const 0\)\s+\(i32\.add \(i32\.load offset=260 \(i32\.const 0\)\) \(i32\.const 1\)\)\)\)\)\)\)\s+\(i64\.store offset=280/, '(nop)))))\n  (i64.store offset=280')]]],
  ['inside_without_radius', ['N4'], [[L, re(/\(f64\.le \(f64\.mul \(f64\.const 4\.0\) \(f64\.load offset=272 \(i32\.const 0\)\)\)\s+\(f64\.load offset=24 \(call \$n_rowp \(local\.get \$r\)\)\)\)/, '(f64.lt (f64.load offset=272 (i32.const 0)) (f64.const 1.0))')]]],
  ['carbon_radius_one_bit', ['N2','N1'], [[T, flipByte(64+5*32+24)]]],
  ['assemble_does_not_post', ['N5','N1','N4'], [[L, sub('(call $n_post (local.get $b))','')]]],
  ['binding_left_in_u', ['N3','N1','N5'], [[L, re(/\(f64\.load offset=16 \(global\.get \$NUC3\)\)\)\)\s+\(i32\.store offset=256/, '(f64.const 1.0)))\n          (i32.store offset=256')]]],
];
let ok = 0;
for (const [name, red, edits] of plants) {
  const dir = `build/plant3n_${name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  for (const f of fs.readdirSync('src')) fs.copyFileSync(`src/${f}`, `${dir}/${f}`);
  for (const [f, ed] of edits) { const p=`${dir}/${f}`; const s=ed(fs.readFileSync(p,'utf8'));
    if(s===null){console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1);}
    fs.writeFileSync(p, s); }
  execFileSync('./build.sh',[dir,`${dir}/kernel.wasm`],{stdio:'pipe'});
  const out = spawnSync('node',['gate3n.mjs',`${dir}/kernel.wasm`],{encoding:'utf8'}).stdout;
  const failed = [...out.matchAll(/^(N\d) [^:]*: FAIL/gm)].map(m=>m[1]);
  const good = failed.includes(red[0]) && failed.every(g=>red.includes(g));
  if (good) ok++;
  console.log(`${good?'CAUGHT':'WRONG '} ${name}: red ${failed.join(',')||'none'} (named ${red[0]}; allowed ${red.join(',')})`);
}
console.log(`S3 plants: ${ok}/${plants.length}`);
process.exit(ok===plants.length?0:1);
