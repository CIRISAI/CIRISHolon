// bar.mjs: G-RD12's bar, derived from counted work.
//
// usage: node bar.mjs [--segments]
//
// Builds the reader tier from the family's three fragments (read where they are, in the repository) and
// the prototype's two (copied here), and P-RD12's copy; checks the control against the prototype's pin;
// counts the executed instruction lines of one call fd_beat(20) and one call rd_hop(300) at G-RD12's
// fixture statically from the flat text (count.mjs) and again on an instrumented copy of each module
// (wat.mjs: a counter per function, added to at every straight-line segment, and a counter per loop body);
// prints the per-site and per-call counts, the two ratios and the bar.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, segTable, instrument } from './wat.mjs';
import { staticCount, HOPS, hit } from './count.mjs';
import { fixture, SIDE, BEATS, HOPS_N, SCHEDULE } from './state.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PROTO = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const FAM = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/src_relational_simd';
const PIN = 'f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a';
const FAMILY_20 = 'a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0';
const PLANT_FROM = '(call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))';
const PLANT_TO = '(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1)) (call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))';
process.env.PATH = `/tmp/claude-0/s/139123152730/scratchpad/bin:${process.env.PATH}`;

const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (s) => new RegExp(s.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const run = (cmd, args, env) => { const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, ...env } }); if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${r.stderr}`); return r.stdout; };
const fmt = (n) => n.toLocaleString('en-US');

function build(tag, plant) {
  const dir = join(HERE, 'build'), src = join(dir, `src_${tag}`);
  rmSync(src, { recursive: true, force: true }); mkdirSync(src, { recursive: true });
  for (const f of ['60_reader_simd.wat', '70_reader_marks_simd.wat']) copyFileSync(join(PROTO, 'src_reader_simd', f), join(src, f));
  if (plant) {
    const p = join(src, '60_reader_simd.wat'), s = readFileSync(p, 'utf8'), k = (s.match(ws(PLANT_FROM)) || []).length;
    if (k !== 1) throw new Error(`P-RD12's text matches ${k} times`);
    writeFileSync(p, s.replace(ws(PLANT_FROM), () => PLANT_TO));
  }
  const out = join(dir, `${tag}.wasm`);
  run('bash', [join(HERE, 'build_reader_simd.sh'), FAM, src, out], { READER_BUILD_DIR: join(dir, `joined_${tag}`) });
  const text = run('wasm-tools', ['print', out]);
  writeFileSync(join(dir, `${tag}.printed.wat`), text);
  const mod = parse(text);
  const ic = instrument(mod);
  writeFileSync(join(dir, `${tag}.ic.wat`), ic.text);
  run('wasm-tools', ['parse', join(dir, `${tag}.ic.wat`), '-o', join(dir, `${tag}.ic.wasm`)]);
  run('wasm-tools', ['validate', join(dir, `${tag}.ic.wasm`)]);
  return { out, mod, loops: ic.loops, icWasm: join(dir, `${tag}.ic.wasm`) };
}

async function measure(b) {
  const e = (await WebAssembly.instantiate(readFileSync(b.icWasm), {})).instance.exports;
  fixture(e);
  const zero = () => { for (const f of b.mod.funcs) e[`__ic_${f.idx}`].value = 0n; for (const l of b.loops) e[`__lp${l.k}`].value = 0n; };
  const take = () => {
    const per = new Map(); let total = 0;
    for (const f of b.mod.funcs) { const n = Number(e[`__ic_${f.idx}`].value); if (n) { per.set(f.idx, n); total += n; } }
    const loops = new Map(); for (const l of b.loops) { const n = Number(e[`__lp${l.k}`].value); if (n) loops.set(l.k, n); }
    return { per, total, loops };
  };
  zero(); e.fd_beat(BEATS); const fd = take();
  zero(); e.rd_hop(HOPS_N); const rd = take();
  zero(); e.fd_beat(BEATS); const fd2 = take();
  zero(); e.rd_hop(HOPS_N); const rd2 = take();
  return { fd, rd, fd2, rd2 };
}

function compare(label, mod, st, ins) {
  const names = new Map(mod.funcs.map((f) => [f.idx, f.name]));
  const keys = [...new Set([...st.m.keys(), ...ins.per.keys()])].sort((a, b) => (ins.per.get(b) ?? 0) - (ins.per.get(a) ?? 0));
  let bad = 0;
  const rows = keys.map((k) => { const s = st.get(k), i = ins.per.get(k) ?? 0; if (s !== i) bad++; return `    ${names.get(k).padEnd(14)} ${fmt(s).padStart(14)} ${fmt(i).padStart(14)}${s === i ? '' : '  DIFFERS'}`; });
  console.log(`  ${label}: static ${fmt(st.total)}, instrumented ${fmt(ins.total)}, ${bad === 0 ? 'equal in every function' : `${bad} functions differ`}`);
  return { rows, bad };
}

const showSegs = process.argv.includes('--segments');
const C = build('control', false), P = build('plant', true);
console.log(`bar.mjs: G-RD12's bar from counted work (node ${process.version}, ${run('wasm-tools', ['--version']).trim()})`);
console.log(`build: family 20_encounter_simd.wat ${sha(join(FAM, '20_encounter_simd.wat')) === FAMILY_20 ? 'at Appendix R\'s digest' : 'NOT at Appendix R\'s digest'}; control ${sha(C.out)} ${sha(C.out) === PIN ? '= the prototype\'s pin (G-RD0)' : 'DIFFERS FROM THE PIN'}; P-RD12 ${sha(P.out)}${sha(P.out) === sha(join(PROTO, 'build/plants_reader/P-RD12.wasm')) ? ' = the prototype\'s P-RD12.wasm' : ''}`);

if (showSegs) for (const n of ['fd_beat', 'rd_hop', '$rd_step', '$shift', '$project', '$hopcode', '$fd_hit', '$fd_encounter', '$enc_layer']) {
  for (const [tag, B] of [['control', C], ['plant', P]]) {
    if (tag === 'plant' && n !== '$rd_step') continue;
    const f = B.mod.byName.get(n) ?? B.mod.exports.get(n);
    console.log(`segments of ${n} (${tag}):`); for (const s of segTable(f)) console.log(`    ${String(s.k).padStart(2)} ${String(s.n).padStart(3)}  ${s.first}  ...  ${s.last}`);
  }
}

const L = SIDE, V = L ** 3, L2 = L * L;
const sc = staticCount(C.mod), sp = staticCount(P.mod, { plant: true });
const fdS = sc.fd_beat(L, SCHEDULE, BEATS), rdS = sc.rd_hop(L, SCHEDULE, HOPS_N, 0), rdP = sp.rd_hop(L, SCHEDULE, HOPS_N, 0), fdP = sp.fd_beat(L, SCHEDULE, BEATS);

// per site and per call, read off the text
console.log(`\nper site at any side (instruction lines, callees included):`);
const axisSite = [0, 1, 2].map((a) => sc.shiftParts(L, a, 1, 0).site.total);
const wrap = sc.shiftParts(L, 0, 1, 0).wrapPlus.total;
const pulseSite = 2 * sc.layerSite().total;
console.log(`  shift, axis 0: ${axisSite[0]}; axis 1: ${axisSite[1]}; axis 2: ${axisSite[2]} (a copy is ${[0, 1, 2].map((a) => sc.shiftParts(L, a, 1, 0).copy.total).join(', ')}; the site's own lines ${axisSite[0] - 3 * sc.shiftParts(L, 0, 1, 0).copy.total}, three copies)`);
console.log(`  a wrapped gather (a site with lo or hi, three copies): ${wrap} more each; a hop of weight w wraps w L^2 sites on each side`);
console.log(`  pulse: two layers of ${sc.layerSite().total} (three $givens of ${sc.leaves.givens.total} and ${sc.layerSite().total - 3 * sc.leaves.givens.total} of the loop) = ${pulseSite}`);
const shiftCalls = HOPS.map(([a, w]) => sc.shift(L, a, w, 0).total);
const shiftBeat = shiftCalls.reduce((x, y) => x + y, 0);
const pulseF = sc.fd_encounter(L, 0).total, pulseI = sc.fd_encounter(L, 1).total;
console.log(`per call at side ${L} (V = ${fmt(V)}):`);
console.log(`  the fifteen shifts of a beat: ${shiftCalls.map(fmt).join(', ')}; ${fmt(shiftBeat)} a beat = 5 V (${axisSite.join(' + ')}) + 144 x 18 L^2 + ${shiftBeat - 5 * V * (axisSite[0] + axisSite[1] + axisSite[2]) - 144 * 18 * L2}`);
console.log(`  a pulse: forward ${fmt(pulseF)} = ${pulseSite} V + ${pulseF - pulseSite * V}; inverse ${fmt(pulseI)} = ${pulseSite} V + ${pulseI - pulseSite * V}`);
const sixPulses = HOPS.reduce((acc, _, h) => acc + hit(SCHEDULE, h), 0);
const fdBeat1 = sc.fd_beat(L, SCHEDULE, 1).total, rdBeat1 = sc.rd_hop(L, SCHEDULE, 15, 0).total, rdPBeat1 = sp.rd_hop(L, SCHEDULE, 15, 0).total;
console.log(`  one beat (schedule ${SCHEDULE}: ${sixPulses} pulses): fd_beat ${fmt(fdBeat1)}; rd_hop(15) ${fmt(rdBeat1)} (${fmt(rdBeat1 - fdBeat1)} more: the clock, the tier record, bind and unbind); P-RD12's rd_hop(15) ${fmt(rdPBeat1)} (${fmt(rdPBeat1 - rdBeat1)} more: fifteen forward and fifteen inverse pulses and 60 lines)`);

// the instrumented copies
const mc = await measure(C), mp = await measure(P);
console.log(`\nstatic count against the instrumented copy (a counter per function, added to by every segment; ${C.mod.funcs.length} functions, ${C.loops.length} loops):`);
const r1 = compare(`control fd_beat(${BEATS})`, C.mod, fdS, mc.fd);
const r2 = compare(`control rd_hop(${HOPS_N})`, C.mod, rdS, mc.rd);
const r3 = compare(`P-RD12 fd_beat(${BEATS})`, P.mod, fdP, mp.fd);
const r4 = compare(`P-RD12 rd_hop(${HOPS_N})`, P.mod, rdP, mp.rd);
const repeat = mc.fd2.total === mc.fd.total && mc.rd2.total === mc.rd.total && mp.fd2.total === mp.fd.total && mp.rd2.total === mp.rd.total;
console.log(`  a second call of each counts the same: ${repeat ? 'yes' : 'NO'}`);
console.log(`  by function, control rd_hop(${HOPS_N}) (static, instrumented):`); for (const r of r2.rows) console.log(r);
console.log(`  by function, P-RD12 rd_hop(${HOPS_N}) (static, instrumented):`); for (const r of r4.rows) console.log(r);
// loop bodies
const loopName = (B, k) => { const l = B.loops[k]; return `${l.func}.${l.label}`; };
const expectLoops = (B, which) => {
  const pulses = BEATS * sixPulses + (which === 'plantrd' ? 2 * HOPS_N : 0);
  const want = new Map([['$shift.$cells', HOPS_N * (V + 1)], ['$shift.$copies', HOPS_N * 3 * V], ['$enc_layer.$cells', pulses * 2 * (V + 1)]]);
  if (which === 'fd') { want.set('(;78;).$beats', BEATS + 1); want.set('(;78;).$hops', BEATS * 16); }
  else { want.set('(;111;).$again', HOPS_N + 1); want.set('(;111;).$tagain', 2 * HOPS_N); }
  return want;
};
let loopBad = 0;
for (const [B, m, tag] of [[C, mc.fd, 'fd'], [C, mc.rd, 'rd'], [P, mp.fd, 'fd'], [P, mp.rd, 'plantrd']]) {
  const want = expectLoops(B, tag), got = new Map([...m.loops].map(([k, n]) => [loopName(B, k), n]));
  for (const k of new Set([...want.keys(), ...got.keys()])) if (want.get(k) !== got.get(k)) { loopBad++; console.log(`  loop ${k}: expected ${want.get(k)}, counted ${got.get(k)}`); }
}
console.log(`  loop bodies entered (a counter per loop body): ${loopBad === 0 ? `as the text says on all four calls: $shift.$cells ${fmt(HOPS_N * (V + 1))} (V + 1 tests a shift), $shift.$copies ${fmt(HOPS_N * 3 * V)}, $enc_layer.$cells ${fmt(BEATS * sixPulses * 2 * (V + 1))} on the control and ${fmt((BEATS * sixPulses + 2 * HOPS_N) * 2 * (V + 1))} on P-RD12's rd_hop` : `${loopBad} DIFFER`}`);

const ok = r1.bad + r2.bad + r3.bad + r4.bad + loopBad === 0 && repeat && fdP.total === fdS.total;
const Rc = rdS.total / fdS.total, Rp = rdP.total / fdP.total, bar = Math.sqrt(Rc * Rp);
console.log(`\nthe ratios (executed instruction lines, one call against one call, side ${L}, schedule ${SCHEDULE}, one tier, encmask 1):`);
console.log(`  N(fd_beat(${BEATS})) = ${fmt(fdS.total)}`);
console.log(`  N(rd_hop(${HOPS_N})) = ${fmt(rdS.total)}             control: R_c = ${Rc.toFixed(7)}  (1 + ${((Rc - 1)).toExponential(3)})`);
console.log(`  N(P-RD12 rd_hop(${HOPS_N})) = ${fmt(rdP.total)}     plant:   R_p = ${Rp.toFixed(5)}`);
const A = fdBeat1, add = rdPBeat1 - rdBeat1;
console.log(`  R_p - R_c = (P-RD12's lines a beat over fd_beat's) = ${fmt(add)} / ${fmt(A)} = ${(add / A).toFixed(5)}: thirty pulses of ${pulseSite} V on fifteen shifts and six pulses, 30 x ${pulseSite} V / (${5 * (axisSite[0] + axisSite[1] + axisSite[2])} V + ${sixPulses} x ${pulseSite} V + 2592 L^2) = ${(30 * pulseSite * L / ((5 * (axisSite[0] + axisSite[1] + axisSite[2]) + sixPulses * pulseSite) * L + 2592)).toFixed(5)} at L = ${L} with the per-call lines left out`);
console.log(`\nthe bar: the geometric middle of the two derived ratios, equal margin in the logarithm`);
console.log(`  bar = sqrt(R_c x R_p) = sqrt(${Rc.toFixed(7)} x ${Rp.toFixed(5)}) = ${bar.toFixed(5)}`);
console.log(`  margin: ln(bar / R_c) = ln(R_p / bar) = ln(R_p / R_c) / 2 = ${(Math.log(Rp / Rc) / 2).toFixed(4)}`);
console.log(ok ? 'COUNTS AGREE' : 'COUNTS DISAGREE');
writeFileSync(join(HERE, 'counts.json'), JSON.stringify({ side: L, beats: BEATS, hops: HOPS_N, schedule: SCHEDULE, N_fd: fdS.total, N_rd: rdS.total, N_rdP: rdP.total, N_fdP: fdP.total, Rc, Rp, bar, perSite: { shift: axisSite, wrap, pulse: pulseSite }, pulseF, pulseI, shiftCalls, beat: { fd: fdBeat1, rd: rdBeat1, rdP: rdPBeat1 } }, null, 1));
process.exit(ok ? 0 : 1);
