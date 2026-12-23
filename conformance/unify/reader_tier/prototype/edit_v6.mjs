import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/';
const once = (t, a, b, name) => { const n = t.split(a).length - 1; if (n !== 1) throw new Error(name + ': anchor occurs ' + n + ' times'); return t.replace(a, () => b); };
// 1. the fragment: the flags byte is the drawer's (bit 1, the lighter sphere), not the kind of weight
let m = readFileSync(W + 'src_reader_simd/70_reader_marks_simd.wat', 'utf8');
m = once(m, '          (local.get $j)\n          (local.get $what)\n          (i32.const 0)))', '          (local.get $j)\n          (i32.shl (i32.gt_u (local.get $n) (i32.const 512)) (i32.const 1))\n          (i32.const 0)))', 'flags');
writeFileSync(W + 'src_reader_simd/70_reader_marks_simd.wat', m);
writeFileSync(W + '70_reader_marks_simd.wat', m);
// 2. the gate host
let t = readFileSync(W + 't_reader.mjs', 'utf8');
t = once(t, "    return rows.slice(0, Math.min(cap, 2048)).map((r) => {", "    const cut = rows.slice(0, Math.min(cap, 2048)), fl = cut.length > 512 ? 2 : 0;\n    return cut.map((r) => {", 'cut');
t = once(t, "kind: 7, detail: j, flags: what, variant: 0 }; });", "kind: 7, detail: j, flags: fl, variant: 0 }; });", 'fl');
t = once(t, "  run(0, 0, 5000, 0.055, 'tier0-cap');\n", "  run(0, 0, 5000, 0.055, 'tier0-cap'); run(0, 0, 512, 0.055, 'edge512'); run(0, 0, 513, 0.055, 'edge513');\n", 'edge');
const block = `  // (e) a host appends records through the family's rs_put52 while the count is below the cap
  let appendBad = 0; const appendNotes = [];
  const line = (i) => [2, -0.5 + 0.01 * i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 * i, -0.5, 0, 0xffc7b08f | 0, 0, 0, 0, 0];
  const lineBad = (off, i) => { const d = new DataView(e.memory.buffer), fr = Math.fround, want = [fr(-0.5 + 0.01 * i), fr(0.5), fr(-0.5), fr(0.004), 0, 0, fr(0.5), fr(0.5 - 0.02 * i), fr(-0.5), 0]; let b = 0; for (let q = 0; q < 10; q++) if (d.getFloat32(off + 4 * q, true) !== want[q]) b++; if (d.getUint32(off + 40, true) !== 0xffc7b08f || d.getInt32(off + 44, true) !== 0 || d.getUint32(off + 48, true) !== 2) b++; return b; };
  const append = (fill, cap, j, what, scale, wantN, wantA) => { e.rd_init(L, 3, 0, 1, TH, Q, MIX); field(e, 0).set(fill); e.rd_view(); const n = e.rd_marks(cap, j, what, scale), p = e.rs_marks_ptr(), before = u8(e, p, 52 * n).slice(); let a = 0; for (let i = 0; i < 12; i++) a += e.rs_put52(...line(i)); const end = e.rs_marks_end(), after = u8(e, p, 52 * n); let moved = 0; for (let i = 0; i < 52 * n; i++) if (after[i] !== before[i]) moved++; let wrong = 0; for (let i = 0; i < a; i++) wrong += lineBad(p + 52 * (n + i), i); if (!(n === wantN && a === wantA && end === n + a && e.rs_mark_count() === n + a && moved === 0 && wrong === 0)) appendBad++; appendNotes.push(n + '+' + a); };
  const five = new Float64Array(12 * L * L * L); for (const s of [5, 700, 701, 4000, 3000]) five[12 * s] = 0.4;
  const rnd = randomState(L, 61);
  append(rnd, 228, 1, 1, 0.1, 216, 12); append(rnd, 216, 1, 1, 0.1, 216, 0); append(rnd, 220, 1, 1, 0.1, 216, 4); append(five, 64, 0, 0, 0.055, 5, 12); append(five, 14, 0, 0, 0.055, 5, 9); append(rnd, 2048, 2, 1, 0.1, 8, 12);
`;
t = once(t, "  say('G-RD8', `the marks against the rule", block + "  say('G-RD8', `the marks against the rule", 'block');
t = once(t, "marks from an empty field; first tags ${g0.slice(0, 7).map((m) => m.tag).join(',')}`, bad === 0 && litBad === 0 && none === 0 && empty === 0, `${bad} ${litBad} ${none} ${empty}`);",
  "marks from an empty field, host appends through rs_put52 not as stated (written+appended ${appendNotes.join(' ')}); first tags ${g0.slice(0, 7).map((m) => m.tag).join(',')}`, bad === 0 && litBad === 0 && none === 0 && empty === 0 && appendBad === 0, `${bad} ${litBad} ${none} ${empty} ${appendBad}`);", 'say');
writeFileSync(W + 't_reader.mjs', t);
// 3. the plants host
let p = readFileSync(W + 'plants_reader_proto.mjs', 'utf8');
p = once(p, "    '(local.set $up (call $complex (local.get $ax) (local.get $ay)))'],\n];", "    '(local.set $up (call $complex (local.get $ax) (local.get $ay)))'],\n  ['P-RD8d', 'the marks call closes the buffer at the count of lit sites', 'G-RD8', M,\n    '(i32.store offset=16 (global.get $RDH) (local.get $lit))',\n    '(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))'],\n  ['P-RD8e', 'the lighter sphere taken one mark early', 'G-RD8', M,\n    '(i32.gt_u (local.get $n) (i32.const 512))',\n    '(i32.ge_u (local.get $n) (i32.const 512))'],\n];", 'plants');
writeFileSync(W + 'plants_reader_proto.mjs', p);
console.log('edited');
