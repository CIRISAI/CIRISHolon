// mkplants.mjs: writes plants_amend.mjs, the prototype plant harness on the amended family (scratch, binds nothing).
import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const G = new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const A = G.replace(/\/write\/gates$/, '');
let s = fs.readFileSync(`${W}/plants_reader_proto.mjs`, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${k} matches: ${a.slice(0, 60)}`); s = s.replace(a, () => b); };
rep("const FAM = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/src_relational_simd';", `const FAM = '${A}/write/fam_a';`);
rep("const work = join(W, 'build', 'plants_reader');", `const work = '${G}/build/plants';`);
rep("const a = [join(W, 't_reader.mjs'), wasm];", `const a = ['${G}/t_reader_amend.mjs', wasm];`);
rep("const ctl = gate(ctlWasm);", "const ctl = gate(ctlWasm, 'G-RD1,G-RD2,G-RD3,G-RD4,G-RD5,G-RD6,G-RD7,G-RD8,G-RD9,G-RD10,G-RD11,G-RD13');\nconsole.log(ctl.out.trim());");
// P-RD2: the old places restored in the tier, one sub-step late
rep(`  ['P-RD2', 'the schedule one sub-step early', 'G-RD2', A,
    '(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))',
    '(if (call $fd_hit (i32.add (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))'],`,
`  ['P-RD2', 'the schedule one sub-step late (the old places, in the tier)', 'G-RD2', A,
    '(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))',
    '(if (call $fd_hit (i32.sub (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))'],
  ['P-RD2c', "the family's old places (in the family's fragment)", 'G-RD2', 'F',
    '(i32.eq (global.get $SCHEDULE) (i32.const 1))) (i32.add (local.get $h) (i32.const 1)))',
    '(i32.eq (global.get $SCHEDULE) (i32.const 1))) (local.get $h))'],`);
// P-RD12 is G-RD12's, read by the protocol of amendment 1 item 1, not here
s = s.replace(/  \['P-RD12',[\s\S]*?\],\n/, '');
// a plant on the family's fragment F builds from a planted copy of the family
rep("const build = (dir, out) => spawnSync('bash', [join(W, 'build_reader_simd.sh'), FAM, dir, out],", "const build = (dir, out, fam = FAM) => spawnSync('bash', [join(W, 'build_reader_simd.sh'), fam, dir, out],");
rep("  const p = join(dir, frag), s = fs.readFileSync(p, 'utf8'), t = edit(anchor, repl)(s);",
"  let famDir = FAM;\n  if (frag === 'F') { famDir = join(dir, 'fam'); fs.mkdirSync(famDir, { recursive: true }); for (const f of fs.readdirSync(FAM)) fs.copyFileSync(join(FAM, f), join(famDir, f)); }\n  const p = frag === 'F' ? join(famDir, '20_encounter_simd.wat') : join(dir, frag), s = fs.readFileSync(p, 'utf8'), t = edit(anchor, repl)(s);");
rep("  const b = build(dir, wasm);\n  if (b.status !== 0) {", "  const b = build(dir, wasm, famDir);\n  if (b.status !== 0) {");
rep("  console.log(`${id} (${what}) -> ${g}: ${caught ? 'CAUGHT' : 'MISSED'} ${line ? line.n.slice(0, 200)", "  console.log(`${id} (${what}) -> ${g}: ${caught ? 'CAUGHT' : 'MISSED'} [${fs.existsSync(wasm) ? (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(wasm)).digest('hex').slice(0, 16) : '-'}] ${line ? line.n.slice(0, 200)");
fs.writeFileSync(`${G}/plants_amend.mjs`, s);
console.log('written');
