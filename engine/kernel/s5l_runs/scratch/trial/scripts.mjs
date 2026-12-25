// scripts.mjs, scratch for briefs/LAW.md: the ten scripts of B12 and their records, run on a trial copy of the module.
// A script is a list of steps: { c: the call's text, f: (m, e) => its return, o: what its record adds } for a call, and
// { w: (m, e) => void } for the gate's own writes between calls. A trap ends a script and is its last record.
// Nothing here is the build: the gate of the build writes its own scripts from B12 (scripts5l.mjs).
import * as L from '../lib.mjs';

export const HEAD0 = 0, LEDGER = 0x10000, CONST5 = 0x1E60000, SPECIES5 = 0x1E60040, TERM5 = 0x1E600C0, SCENE1 = 0x1E66000, MOLTYPE5 = 0x1E8F900;
export const R5 = 0x1E90000, F5 = 0x1EC4000, KICE5 = 0x49B2000, LW5 = 0x53F0000, LBANK5 = 0x53F0100, LNODE5 = 0x53F1000;
export const NAMES = ['law0', 'words2', 'nodes', 'sweep', 'col1', 'dt1', 'frame1', 'film1', 'nan1', 'refuse'];
export const MASKS = [0, 124, 121, 117, 109, 93, 61];
export const SHIFTS = Array.from({ length: 601 }, (_, i) => 2.0 + (i * 0.01)).concat(L.fromBits('0x400b99dc768006d6'), L.fromBits('0x401208af26f71e54'));

export function fnv(u8, at, n) {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < n; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[at + i])) * 0x100000001b3n);
  return h;
}
const I = (x) => BigInt.asIntN(64, x), U = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
const word = (x) => (Number.isNaN(x) ? 'NaN' : L.bits(x));

export function fresh(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports, buf = X.memory.buffer;
  return { X, u8: new Uint8Array(buf), d: new DataView(buf) };
}
// the hashes a script names, over the module's own boot bytes
export function hashes(mod) {
  const m = fresh(mod);
  return { fnv: fnv(m.u8, KICE5, 4096), fnv1: fnv(m.u8, SCENE1, 17312), lf0: fnv(m.u8, LBANK5 + 32, 320), lf1: fnv(m.u8, LBANK5 + 352, 320), lfn: fnv(m.u8, LNODE5, 9424) };
}

// a record after a call (B12); o.nan leaves out the two hashes that would hold a NaN's bits, o.frame adds S5's reads at a frame
export const FIELDS = ['return', 'l_digest', 'm_state_digest', 'k_digest', 'm_e_pot', 'm_e_kin', 'l_now', 'l_off', 'l_refusals', 'l_why', 'm_init_refusals', 'k_refusals', 'k_why', 'm_n', 'scene5', 'side5', 'floor5', 'ceil5', 'F5',
  'm_energy', 'm_work', 'm_wander', 'm_transitions', 'ledger_count', 'l0_5', 'q', 'm_marks_digest'];
export function record(m, ret, o = {}) {
  const { X, d, u8 } = m, h = (at) => L.bits(d.getFloat64(HEAD0 + at, true)), n = X.m_n();
  const r = [String(ret ?? 0), U(X.l_digest()), o.nan ? 'not recorded' : U(X.m_state_digest()), U(X.k_digest()), word(X.m_e_pot()), word(X.m_e_kin()),
    X.l_now(), X.l_off(), X.l_refusals(), X.l_why(), X.m_init_refusals(), X.k_refusals(), X.k_why(), n, d.getInt32(HEAD0 + 644, true), h(648), h(656), h(664),
    o.nan ? 'not recorded' : U(fnv(u8, F5, 72 * n))];
  if (o.frame) {
    const rows = d.getInt32(HEAD0 + 60, true), q = [];
    for (let i = 0; i < rows; i++) q.push(L.bits(d.getFloat64(LEDGER + (32 * i) + 16, true)));
    r.push(L.bits(X.m_energy()), L.bits(X.m_work()), L.bits(X.m_wander()), String(X.m_transitions()), rows, h(776), q.join(' '), U(X.m_marks_digest()));
  }
  return r;
}

// the calls
const REC = (k) => LBANK5 + 32 + (320 * k), T = (row, p) => TERM5 + (64 * row) + 16 + (8 * p), TA = (row) => TERM5 + (64 * row) + 4, TB = (row) => TERM5 + (64 * row) + 8;
const call = (c, f, o) => ({ c, f, o });
const law = (k, off, h, x = 0n) => call(`l_law(${k}, ${off}, ${h}${x ? ' ^ 1' : ''})`, (m, e) => m.X.l_law(k, off, I(e[h] ^ x)));
const lawOver = (k, off, h) => call(`l_law(${k}, ${off}, ${h})`, (m) => m.X.l_law(k, off, I(fnv(m.u8, REC(k), 320))));   // the hash over the changed record
const dimer = (k, x, y, z, bad = 0n) => call(`l_dimer(${k}, ${x}, ${y}, ${z}, lfn${bad ? ' ^ 1' : ''})`, (m, e) => m.X.l_dimer(k, x, y, z, I(e.lfn ^ bad)));
const BOOT = call('m_boot', (m) => m.X.m_boot()), RESET = call('k_reset', (m) => m.X.k_reset());
const column = (nz, side, rise, t) => call(`k_column(${nz}, ${side}, ${rise}, ${t}, fnv)`, (m, e) => m.X.k_column(nz, side, rise, t, I(e.fnv)));
const bath = (on, t, tau, o) => call(`m_set_bath(${on}, ${t}, ${tau})`, (m) => m.X.m_set_bath(on, t, tau), o);
const HOLD = call('k_hold(1)', (m) => m.X.k_hold(1));
const steps = (n) => call(`k_steps(${n})`, (m) => m.X.k_steps(n));
const advance = (n, o) => call(`m_advance(${n})`, (m) => m.X.m_advance(n), o);
const FRAME = call('m_frame(1)', (m) => m.X.m_frame(1), { frame: true });
const setFrame = call('m_set_frame(14.75, 14.75, 10.22, 4.0)', (m) => m.X.m_set_frame(14.75, 14.75, 10.22, 4.0), { frame: true });
const ZONE = call('k_zone(0, 1, 0.0, 6.0, 60.0, 0.0022)', (m) => m.X.k_zone(0, 1, 0.0, 6.0, 60.0, 0.0022));
const init = (nm, scene, h = 'fnv1') => call(`${nm}(${scene}, ${h})`, (m, e) => m.X[nm](scene, h === '0' ? 0n : I(e[h])));
// the gate's writes, kept so that BACK puts them right
const put = (at, n, f) => ({ w: (m) => { (m.kept ??= []).push([at, m.u8.slice(at, at + n)]); f(m); } });
const i32 = (at, x) => put(at, 4, (m) => m.d.setInt32(at, x, true));
const f64 = (at, x) => put(at, 8, (m) => m.d.setFloat64(at, typeof x === 'function' ? x(m) : x, true));
const BACK = { w: (m) => { while (m.kept.length) { const [at, b] = m.kept.pop(); m.u8.set(b, at); } } };
// every byte that B4's items 1 to 6 write
export const WRITTEN = [[CONST5, 32], [SPECIES5, 12], [SPECIES5 + 16, 12], [TERM5, 12], [TERM5 + 16, 48], [TERM5 + 64, 12], [TERM5 + 80, 48], [TERM5 + 256, 192],
  [MOLTYPE5 + 32, 24], [MOLTYPE5 + 64, 8], [MOLTYPE5 + 80, 8], [MOLTYPE5 + 96, 8], [MOLTYPE5 + 112, 8]];
const SCRIBBLE = { w: (m) => WRITTEN.forEach(([at, n]) => m.u8.fill(0x5A, at, at + n)) };
const times = (n, ...x) => Array.from({ length: n }, () => x).flat();
const C1 = column(2, 29.5, 10.22, 30.0), D0 = dimer(0, 0.0, 0.0, 0.0);
const cuts = (x) => [f64(T(0, 1), x), f64(T(1, 2), x), f64(T(4, 5), x), f64(T(5, 5), x), f64(T(6, 5), x)];

export function script(nm) {
  const h = [BOOT, RESET];
  switch (nm) {
    case 'law0': return [...h, law(1, 1, 'lf1'), law(0, 0, 'lf0'), column(2, 22.0, 7.62, 30.0), bath(1, 100.0, 0.05), HOLD, steps(16), ...times(3, steps(8))];
    case 'words2': return [...h, i32(REC(1) + 276, 0), lawOver(1, 0, 'lf1d'), BACK, f64(REC(0) + 32, 2.0), f64(REC(0) + 40, 0.5), lawOver(0, 0, 'lf0b'), BACK, law(0, 0, 'lf0'),
      SCRIBBLE, law(1, 0, 'lf1'), SCRIBBLE, law(0, 0, 'lf0')];
    case 'nodes': return [...h, ...MASKS.flatMap((off) => [BOOT, law(1, off, 'lf1'), ...Array.from({ length: 65 }, (_, k) => dimer(k, 0.0, 0.0, 0.0))])];
    case 'sweep': return [...h, law(1, 1, 'lf1'), ...SHIFTS.map((z) => dimer(5, 0.0, 0.0, z))];
    case 'col1': return [...h, law(1, 0, 'lf1'), C1, bath(1, 60.0, 0.05), HOLD, steps(16), ...times(3, steps(8))];
    case 'dt1': return [...h, f64(REC(1) + 48, 0.002), lawOver(1, 0, 'lf1b'), C1, ZONE, steps(4), BOOT, RESET, BACK, law(1, 0, 'lf1'), C1, ZONE];
    case 'frame1': return [...h, law(1, 0, 'lf1'), C1, bath(1, 60.0, 0.05), HOLD, steps(16), bath(0, 60.0, 0.5, { frame: true }), ...times(16, FRAME),
      BOOT, RESET, C1, bath(1, 60.0, 0.05), HOLD, steps(16), bath(0, 60.0, 0.5), setFrame, ...times(16, FRAME)];
    case 'film1': return [...h, law(1, 0, 'lf1'), init('m_init_m', 6), ...times(4, advance(1))];
    case 'nan1': return [...h, law(1, 1, 'lf1'), C1, bath(1, NaN, 0.05, { nan: true }), ...times(4, advance(1, { nan: true }))];
    case 'refuse': return [...h, ...REFUSE.map(([s]) => s)];
    default: throw new Error(nm);
  }
}

// refuse, its 57 calls and the writes between them, each call beside what B12 lists: a code, 'S5' for an S5 init that the
// side refuses, 0 for a call that is taken or that returns nothing
export const REFUSE = (() => {
  const l = [], c = (s, want) => l.push([s, want]), w = (...s) => s.forEach((x) => l.push([x, null]));
  // 1
  c(law(2, 0, 'lf1'), 1); c(law(-1, 0, 'lf1'), 1); c(law(1, 2, 'lf1', 1n), 3); c(law(1, 2, 'lf1'), 4); c(law(0, 4, 'lf0'), 4);
  // 2
  w(i32(REC(1) + 8, 8), i32(REC(1) + 12, 15)); c(lawOver(1, 2, 'lf1c'), 4); w(i32(MOLTYPE5 + 4, 2)); c(lawOver(1, 0, 'lf1c'), 5); w(BACK);
  // 3
  for (const ws of [[[4, 2]], [[4, 4]], [[0, 2]], [[88, 1], [92, 2]]]) { w(...ws.map(([at, x]) => i32(MOLTYPE5 + at, x))); c(law(1, 0, 'lf1'), 6); w(BACK); }
  // 4
  c(law(1, 0, 'lf1'), 0);
  // 5
  c(dimer(65, 0.0, 0.0, 0.0, 1n), 7); c(dimer(-1, 0.0, 0.0, 0.0), 7); c(dimer(0, 0.0, 0.0, 0.0, 1n), 8);
  // 6
  for (const x of [i32(TA(4), -1), i32(TB(4), 2), i32(TB(6), 0), i32(TB(5), 0), f64(T(4, 0), 1.0e301), f64(T(5, 2), -1.0e301), f64(T(4, 1), 0.0), f64(T(5, 3), 0.0), f64(T(4, 4), -1.0),
    f64(T(4, 4), (m) => m.d.getFloat64(T(4, 5), true)), f64(T(4, 5), 7.5), f64(T(4, 1), 100.0), f64(T(5, 3), 100.0)]) { w(x); c(D0, 10); w(BACK); }
  // 7
  for (const at of [T(4, 1), T(4, 0), T(5, 2)]) { w(f64(at, NaN)); c(D0, 10); w(BACK); }
  w(i32(MOLTYPE5 + 4, 7)); c(dimer(0, 16.5, 0.0, 0.0), 10); w(BACK, f64(T(1, 2), 5.0)); c(D0, 10); w(BACK);
  // 8
  c(dimer(0, 16.5, 0.0, 0.0), 11); c(dimer(0, 0.0, -16.5, 0.0), 11); c(dimer(0, 0.0, 0.0, NaN), 11); c(dimer(0, 16.0, 16.0, 16.0), 0);
  // 9
  w(...cuts(30.5)); c(D0, 12); c(dimer(0, 16.5, 0.0, 0.0), 11); c(BOOT, 0); c(init('m_init_m', 6), 'S5'); w(BACK);
  // 10
  w(...cuts(7.0)); c(init('m_init', 1), 0); c(BOOT, 0); c(init('m_init_b', 5), 'S5'); w(BACK);
  // 11
  c(init('m_init', 1), 'S5'); c(init('m_init_b', 4, '0'), 'S5'); c(init('m_init_b', 5), 'S5'); c(init('m_init_m', 6), 0);
  // 12
  c(law(1, 0, 'lf1', 1n), 2); c(law(2, 0, 'lf0'), 1); c(advance(1), 0); c(dimer(5, 0.0, 0.0, 0.0), 0); c(law(0, 0, 'lf0'), 2);
  // 13
  c(BOOT, 0); c(law(0, 0, 'lf0'), 0); c(dimer(0, 0.0, 0.0, 0.0, 1n), 8); w(i32(MOLTYPE5 + 4, 7)); c(D0, 9); w(BACK);
  return l;
})();

// run a script; on.before(m, i, step) and on.after(m, i, step, record) stand round each call, i from 1
export function run(mod, nm, e, on = {}) {
  const m = fresh(mod), recs = [], calls = [];
  for (const s of script(nm)) {
    if (s.w) { s.w(m, e); continue; }
    calls.push(s.c); on.before?.(m, calls.length, s);
    let r;
    try { r = s.f(m, e); } catch (x) { recs.push(['a trap: ' + x.message]); break; }
    const q = record(m, r, s.o); recs.push(q); on.after?.(m, calls.length, s, q);
  }
  return { calls, recs, m };
}
