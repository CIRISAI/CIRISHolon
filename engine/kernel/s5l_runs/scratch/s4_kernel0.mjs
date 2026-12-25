// s4_kernel0.mjs, scratch for briefs/LAW.md: three readings on kernel_s5k.wasm, the bench module, that size law 1's
// scripts before the build. Law 1 is in no module: each reading is the bench module's own lines.
// (1) SHAKE from the scenes' TIP3P sites to law 1's lengths: type row 0's masses and three lengths are overwritten
//     in this process's instance memory only, then S5's inits lay their scenes (the general SHAKE, 200 sweeps, 1e-12).
// (2) frame1's two halves at law 0: the unframed half, then the same column under a frame of half 4.0 and one of
//     7.375, with gate5.mjs's reads for framed5 (the work against the ledger's sum, the balance, the rows). The balance
//     is FM5's: D = m_energy - m_work against D0, its value just before the half's first frame.
// (3) a bath whose temperature is a NaN, at law 0: which calls trap, and m_e_pot after each step.
// usage: node s4_kernel0.mjs   (writes s4_kernel0.txt beside itself)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as L from './lib.mjs';

const out = [];
const say = (s) => { out.push(s); console.log(s); };
const mod = new WebAssembly.Module(readFileSync(join(L.KERNEL, 'kernel_s5k.wasm')));
const SCENE1 = 0x1E66000, MOLTYPE5 = 0x1E8F900, R5 = 0x1E90000, KICE5 = 0x49B2000, LEDGER = 0x10000;
const fnv = (u8, p, len) => { let h = 0xcbf29ce484222325n; for (let i = 0; i < len; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[p + i])) * 0x100000001b3n); return BigInt.asIntN(64, h); };
const [, law1] = L.records(), T1 = L.lay(law1, 0);

say('(1) SHAKE to law 1\'s lengths from the scenes\' TIP3P sites, on kernel_s5k.wasm with type row 0 overwritten in this instance');
for (const [name, call] of [['m_init(1, fnv1)', (e, f1) => e.m_init(1, f1)], ['m_init_m(6, fnv1)', (e, f1) => e.m_init_m(6, f1)]]) {
  const e = new WebAssembly.Instance(mod, {}).exports, dv = new DataView(e.memory.buffer), u8 = new Uint8Array(e.memory.buffer);
  e.m_boot(); const f1 = fnv(u8, SCENE1, 17312);
  [T1.mass[0], T1.mass[1], T1.mass[2]].forEach((m, i) => dv.setFloat64(MOLTYPE5 + 32 + 8 * i, m, true)); dv.setFloat64(MOLTYPE5 + 64, T1.mass_total, true);
  const d0 = [T1.doh, T1.doh, T1.hh]; d0.forEach((d, c) => dv.setFloat64(MOLTYPE5 + 80 + 16 * c, d, true));
  const r = call(e, f1), n = e.m_n(); let worst = 0;
  for (let m = 0; m < n; m++) [[0, 1], [0, 2], [1, 2]].forEach(([a, b], c) => {
    const pa = R5 + 72 * m + 24 * a, pb = R5 + 72 * m + 24 * b, dd = [0, 8, 16].map((k) => dv.getFloat64(pa + k, true) - dv.getFloat64(pb + k, true));
    const d2 = d0[c] * d0[c]; worst = Math.max(worst, Math.abs((d2 - (((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2]))) / d2)); });
  say(`    ${name}: result ${r}, ${n} molecules; the worst abs(d d - s s)/(d d) over ${3 * n} constraints ${worst.toExponential(3)} (SHAKE's bar 1e-12)`);
}

say('');
say('(2) frame1\'s two halves at law 0: k_column(2, 29.5, 10.22, 30.0, fnv), m_set_bath(1, 60.0, 0.05), k_hold(1), k_steps(16), m_set_bath(0, 60.0, 0.5), then sixteen m_frame(1)');
{
  const X = new WebAssembly.Instance(mod, {}).exports, d = new DataView(X.memory.buffer), u8 = new Uint8Array(X.memory.buffer);
  const half = (frame) => {
    X.m_boot(); X.k_reset(); X.k_column(2, 29.5, 10.22, 30.0, fnv(u8, KICE5, 4096));
    X.m_set_bath(1, 60.0, 0.05); X.k_hold(1); X.k_steps(16); X.m_set_bath(0, 60.0, 0.5);
    if (frame) X.m_set_frame(14.75, 14.75, 10.22, frame);
    const D0 = X.m_energy() - X.m_work(), per = [];
    for (let k = 0; k < 16; k++) {
      X.m_frame(1); const cnt = d.getInt32(60, true); let sa = 0.0, sq = 0.0;
      for (let i = 0; i < cnt; i++) { const q = d.getFloat64(LEDGER + 32 * i + 16, true); sa = sa + Math.abs(q); sq = sq + q; }
      per.push({ dev: Math.abs((X.m_energy() - X.m_work()) - D0), ekin: X.m_e_kin(), sa, sq, work: X.m_work(), count: cnt, trans: X.m_transitions(), marks: d.getInt32(824, true) });
    }
    per.bathed = Math.abs(D0 - d.getFloat64(776, true));
    return per;
  };
  const un = half(0), Wu = Math.max(...un.map((p) => p.dev)), keU = un[15].ekin;
  say(`    the unframed half: W = the largest abs(D - D0) of its sixteen frames ${Wu.toFixed(4)} kJ/mol, ke = m_e_kin at the sixteenth ${keU.toFixed(2)}; m_transitions ${un[15].trans}, ledger_count ${un[15].count}; D0 stands ${un.bathed.toFixed(2)} kJ/mol off l0_5, which k_column sets: the sixteen bathed steps' own`);
  for (const h of [7.375, 4.0]) {
    const fr = half(h); let worst = 0, eq = 0, at = 0;
    fr.forEach((p, i) => { const q = p.dev / (Wu + ((Wu / keU) * p.sa)); if (q > worst) { worst = q; at = i + 1; } if (L.bits(p.work) === L.bits(p.sq)) eq++; });
    say(`    m_set_frame(14.75, 14.75, 10.22, ${h}): at the sixteenth frame m_transitions ${fr[15].trans}, ledger_count ${fr[15].count}, the sizes of q summed ${fr[15].sa.toExponential(4)}, m_work ${fr[15].work}, mark_count ${fr[15].marks}; m_work is the ledger's sum from left to right by bits at ${eq} of 16 frames; abs(D - D0) at most ${Math.max(...fr.map((p) => p.dev)).toFixed(3)} kJ/mol, and at most ${worst.toFixed(4)} of W + (W/ke) (the sizes of q summed), at frame ${at}`);
  }
}

say('');
say('(3) a NaN bath at law 0: k_column(2, 29.5, 10.22, 30.0, fnv), m_set_bath(1, NaN, 0.05), then');
for (const [name, steps] of [['m_advance(1) four times', (X, ep) => { for (let i = 0; i < 4; i++) { X.m_advance(1); ep.push(X.m_e_pot()); } }], ['k_steps(4)', (X) => X.k_steps(4)], ['m_frame(1)', (X) => X.m_frame(1)]]) {
  const X = new WebAssembly.Instance(mod, {}).exports, u8 = new Uint8Array(X.memory.buffer);
  X.m_boot(); X.k_reset(); X.k_column(2, 29.5, 10.22, 30.0, fnv(u8, KICE5, 4096)); X.m_set_bath(1, NaN, 0.05);
  const ep = [];
  try { steps(X, ep); say(`    ${name}: no trap; m_e_pot ${ep.length ? 'after each step ' + ep.join(', ') : X.m_e_pot()}, m_e_kin ${X.m_e_kin()}`); } catch (e) { say(`    ${name}: a trap (${e.message})`); }
}
writeFileSync(join(L.here, 's4_kernel0.txt'), out.join('\n') + '\n');
