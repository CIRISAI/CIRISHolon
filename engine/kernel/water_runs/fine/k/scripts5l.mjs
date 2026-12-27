// The S5l scripts (briefs/LAW.md B12) on the law module, one file for the gate, the planted faults and the measuring
// programs: the module's map, the six scripts as lists of steps, an instance, the record after a call, and a run.
// A step is a call, { c: its text, f: (m, e) => its return, o: what its record adds }, or a word that the gate writes
// between calls, { w: (m) => {} }. m is an instance (fresh) and e the hashes that a script names (hashes, or the
// pins' own words as BigInts). A record is an array in the order of FIELDS: 64-bit words as 0x and sixteen digits,
// i32 words as numbers, the return and m_transitions as decimal text. A trap ends a script: its record is one text.

// ---- the module's map (src_s5l/00_memory.wat; LAW.md B1, B3) ------------------------------------------------------
export const HEAD0 = 0, LEDGER = 0x10000;
export const CONST5 = 0x1E60000, SPECIES5 = 0x1E60040, TERM5 = 0x1E600C0, SCENE1 = 0x1E66000, MOLTYPE5 = 0x1E8F900;
export const R5 = 0x1E90000, F5 = 0x1EC4000, KICE5 = 0x49B2000;
export const LW5 = 0x53F0000, LBANK5 = 0x53F0100, LNODE5 = 0x53F1000;
// a record of the bank; word p of a row of TERM5, and the row's two species
const REC = (k) => LBANK5 + 32 + (320 * k), T = (row, p) => TERM5 + (64 * row) + 16 + (8 * p);
const TA = (row) => TERM5 + (64 * row) + 4, TB = (row) => TERM5 + (64 * row) + 8;

// ---- words --------------------------------------------------------------------------------------------------------
const fb = new DataView(new ArrayBuffer(8));
const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
const I = (x) => BigInt.asIntN(64, x);
export const bits = (x) => { fb.setFloat64(0, x); return hex(fb.getBigUint64(0)); };
export const fromBits = (h) => { fb.setBigUint64(0, BigInt(h)); return fb.getFloat64(0); };
// a NaN has no bits of the law's own, so a record names it
const word = (x) => (Number.isNaN(x) ? 'NaN' : bits(x));
// FNV-1a 64 over n bytes of u8 from `at`
export function fnv(u8, at, n) {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < n; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[at + i])) * 0x100000001b3n);
  return h;
}

// ---- an instance --------------------------------------------------------------------------------------------------
export function fresh(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports, buf = X.memory.buffer;
  return { X, u8: new Uint8Array(buf), d: new DataView(buf) };
}
// the hashes that the scripts name, over the module's own bytes at its boot: the ice table's, S5's of its slab, the
// two records' and the dimers'
export function hashes(mod) {
  const { u8 } = fresh(mod);
  return { fnv: fnv(u8, KICE5, 4096), fnv1: fnv(u8, SCENE1, 17312), lf0: fnv(u8, REC(0), 320),
    lf1: fnv(u8, REC(1), 320), lfn: fnv(u8, LNODE5, 9424) };
}

// ---- the record after a call --------------------------------------------------------------------------------------
// the first nineteen stand in every record; the last eight are S5's reads at a frame, where o.frame is set
export const FIELDS = ['return', 'l_digest', 'm_state_digest', 'k_digest', 'm_e_pot', 'm_e_kin', 'l_now', 'l_off',
  'l_refusals', 'l_why', 'm_init_refusals', 'k_refusals', 'k_why', 'm_n', 'scene5', 'side5', 'floor5', 'ceil5', 'F5',
  'm_energy', 'm_work', 'm_wander', 'm_transitions', 'ledger_count', 'l0_5', 'q', 'm_marks_digest'];
export function record(m, ret, o = {}) {
  const { X, d, u8 } = m, head = (at) => bits(d.getFloat64(HEAD0 + at, true)), n = X.m_n();
  const r = [String(ret ?? 0), hex(X.l_digest()), hex(X.m_state_digest()), hex(X.k_digest()), word(X.m_e_pot()),
    word(X.m_e_kin()), X.l_now(), X.l_off(), X.l_refusals(), X.l_why(), X.m_init_refusals(), X.k_refusals(),
    X.k_why(), n, d.getInt32(HEAD0 + 644, true), head(648), head(656), head(664), hex(fnv(u8, F5, 72 * n))];
  if (o.frame) {
    const rows = d.getInt32(HEAD0 + 60, true);
    const q = Array.from({ length: rows }, (_, i) => bits(d.getFloat64(LEDGER + (32 * i) + 16, true)));
    r.push(bits(X.m_energy()), bits(X.m_work()), bits(X.m_wander()), String(X.m_transitions()), rows, head(776),
      q.join(' '), hex(X.m_marks_digest()));
  }
  return r;
}

// ---- the calls ----------------------------------------------------------------------------------------------------
// a hash's name with ` ^ 1` is that hash with its lowest bit turned
const call = (c, f, o) => ({ c, f, o });
const BOOT = call('m_boot', (m) => m.X.m_boot()), RESET = call('k_reset', (m) => m.X.k_reset());
const HOLD = call('k_hold(1)', (m) => m.X.k_hold(1));
const law = (k, off, h, x = 0n) =>
  call(`l_law(${k}, ${off}, ${h}${x ? ' ^ 1' : ''})`, (m, e) => m.X.l_law(k, off, I(e[h] ^ x)));
// the same call with the hash formed over the record as the gate left it
const lawOver = (k, off, h) => call(`l_law(${k}, ${off}, ${h})`, (m) => m.X.l_law(k, off, I(fnv(m.u8, REC(k), 320))));
const dimer = (k, x, y, z, b = 0n) =>
  call(`l_dimer(${k}, ${x}, ${y}, ${z}, lfn${b ? ' ^ 1' : ''})`, (m, e) => m.X.l_dimer(k, x, y, z, I(e.lfn ^ b)));
const column = (nz, side, rise, t) =>
  call(`k_column(${nz}, ${side}, ${rise}, ${t}, fnv)`, (m, e) => m.X.k_column(nz, side, rise, t, I(e.fnv)));
const bath = (on, t, tau, o) => call(`m_set_bath(${on}, ${t}, ${tau})`, (m) => m.X.m_set_bath(on, t, tau), o);
const steps = (n) => call(`k_steps(${n})`, (m) => m.X.k_steps(n));
const advance = (n) => call(`m_advance(${n})`, (m) => m.X.m_advance(n));
const FRAME = call('m_frame(1)', (m) => m.X.m_frame(1), { frame: true });
const WINDOW = call('m_set_frame(14.75, 14.75, 10.22, 4.0)', (m) => m.X.m_set_frame(14.75, 14.75, 10.22, 4.0),
  { frame: true });
const init = (nm, scene, h = 'fnv1') =>
  call(`${nm}(${scene}, ${h})`, (m, e) => m.X[nm](scene, h === '0' ? 0n : I(e[h])));
// the gate's writes, each keeping the bytes it takes, so that BACK writes them all back, the last first
const put = (at, n, f) => ({ w: (m) => { (m.kept ??= []).push([at, m.u8.slice(at, at + n)]); f(m); } });
const i32 = (at, x) => put(at, 4, (m) => m.d.setInt32(at, x, true));
const f64 = (at, x) => put(at, 8, (m) => m.d.setFloat64(at, typeof x === 'function' ? x(m) : x, true));
const nan = (at) => put(at, 8, (m) => m.d.setBigUint64(at, 0x7ff8000000000000n, true));
const BACK = { w: (m) => { while (m.kept.length) { const [at, b] = m.kept.pop(); m.u8.set(b, at); } } };
// the five cut words: the COULOMB row's p1, the LJ row's p2 and the three kind-5 rows' p5
const cuts = (x) => [T(0, 1), T(1, 2), T(4, 5), T(5, 5), T(6, 5)].map((at) => f64(at, x));

// ---- the scripts --------------------------------------------------------------------------------------------------
export const NAMES = ['law0', 'nodes', 'sweep', 'col1', 'frame1', 'refuse'];
// the columns that `nodes` leaves out in turn: the six together, then the field, the walls O-O, H-O and H-H and the
// contacts H-O and H-H, each alone
export const MASKS = [0, 124, 121, 117, 109, 93, 61];
// the shifts of `sweep` along z, angstrom: 601 through the switch, then the two corners
export const SHIFTS = Array.from({ length: 601 }, (_, i) => 2.0 + (i * 0.01))
  .concat(fromBits('0x400b99dc768006d6'), fromBits('0x401208af26f71e54'));

const times = (n, ...x) => Array.from({ length: n }, () => x).flat();
const COL1 = column(2, 29.5, 10.22, 30.0), D0 = dimer(0, 0.0, 0.0, 0.0);
// a column of law 1 brought from rest to 60 K and held there for sixteen steps
const WARM = [COL1, bath(1, 60.0, 0.05), HOLD, steps(16)];

// refuse's 57 calls after the opening two, each beside what B12 lists: the code that it stores, 'S5' for an init of
// S5's that the side refuses, 0 for a call that is taken or returns nothing; null beside each of the gate's writes
export const REFUSE = (() => {
  const l = [], c = (s, want) => l.push([s, want]), w = (...s) => s.forEach((x) => l.push([x, null]));
  const type0 = (at, x) => i32(MOLTYPE5 + at, x), NCONS = 4, NSITES = 0;
  // 1. the index, the hash and the mask of a record
  c(law(2, 0, 'lf1'), 1); c(law(-1, 0, 'lf1'), 1); c(law(1, 2, 'lf1', 1n), 3); c(law(1, 2, 'lf1'), 4);
  c(law(0, 4, 'lf0'), 4);
  // 2. a nucleus that S3's table does not hold
  w(i32(REC(1) + 8, 8), i32(REC(1) + 12, 15)); c(lawOver(1, 2, 'lf1c'), 4);
  w(type0(NCONS, 2)); c(lawOver(1, 0, 'lf1c'), 5); w(BACK);
  // 3. a type row that is no molecule of three sites tied as water's; at 88 the second constraint's two sites
  for (const ws of [[type0(NCONS, 2)], [type0(NCONS, 4)], [type0(NSITES, 2)], [type0(88, 1), type0(92, 2)]]) {
    w(...ws); c(law(1, 0, 'lf1'), 6); w(BACK);
  }
  // 4.
  c(law(1, 0, 'lf1'), 0);
  // 5. the index and the hash of the dimers
  c(dimer(65, 0.0, 0.0, 0.0, 1n), 7); c(dimer(-1, 0.0, 0.0, 0.0), 7); c(dimer(0, 0.0, 0.0, 0.0, 1n), 8);
  // 6. the eleven rules of a kind-5 row
  for (const x of [i32(TA(4), -1), i32(TB(4), 2), i32(TB(6), 0), i32(TB(5), 0), f64(T(4, 0), 1.0e301),
    f64(T(5, 2), -1.0e301), f64(T(4, 1), 0.0), f64(T(5, 3), 0.0), f64(T(4, 4), -1.0),
    f64(T(4, 4), (m) => m.d.getFloat64(T(4, 5), true)), f64(T(4, 5), 7.5), f64(T(4, 1), 100.0),
    f64(T(5, 3), 100.0)]) {
    w(x); c(D0, 10); w(BACK);
  }
  // 7. a NaN in a row; a type row and a cut that S5's own tests refuse
  for (const at of [T(4, 1), T(4, 0), T(5, 2)]) { w(nan(at)); c(D0, 10); w(BACK); }
  w(type0(NCONS, 7)); c(dimer(0, 16.5, 0.0, 0.0), 10); w(BACK);
  w(f64(T(1, 2), 5.0)); c(D0, 10); w(BACK);
  // 8. the shift
  c(dimer(0, 16.5, 0.0, 0.0), 11); c(dimer(0, 0.0, -16.5, 0.0), 11); c(dimer(0, 0.0, 0.0, NaN), 11);
  c(dimer(0, 16.0, 16.0, 16.0), 0);
  // 9. a cut past the dimer's box, and past the tiled slab's
  w(...cuts(30.5)); c(D0, 12); c(dimer(0, 16.5, 0.0, 0.0), 11); c(BOOT, 0); c(init('m_init_m', 6), 'S5'); w(BACK);
  // 10. a cut that the slab holds with water's reach and not with the three types'
  w(...cuts(7.0)); c(init('m_init', 1), 0); c(BOOT, 0); c(init('m_init_b', 5), 'S5'); w(BACK);
  // 11. law 1's cut in S5's scenes
  c(init('m_init', 1), 'S5'); c(init('m_init_b', 4, '0'), 'S5'); c(init('m_init_b', 5), 'S5');
  c(init('m_init_m', 6), 0);
  // 12. a live scene, which l_dimer replaces
  c(law(1, 0, 'lf1', 1n), 2); c(law(2, 0, 'lf0'), 1); c(advance(1), 0); c(dimer(5, 0.0, 0.0, 0.0), 0);
  c(law(0, 0, 'lf0'), 2);
  // 13. the dimers under a law that is not theirs
  c(BOOT, 0); c(law(0, 0, 'lf0'), 0); c(dimer(0, 0.0, 0.0, 0.0, 1n), 8); w(type0(NCONS, 7)); c(D0, 9); w(BACK);
  return l;
})();

// the steps of a script, on a new instance
export function script(nm) {
  const open = [BOOT, RESET];
  switch (nm) {
    case 'law0':
      return [...open, law(1, 1, 'lf1'), law(0, 0, 'lf0'), column(2, 22.0, 7.62, 30.0), bath(1, 100.0, 0.05), HOLD,
        steps(16), ...times(3, steps(8))];
    case 'nodes':
      return [...open, ...MASKS.flatMap((off) =>
        [BOOT, law(1, off, 'lf1'), ...Array.from({ length: 65 }, (_, k) => dimer(k, 0.0, 0.0, 0.0))])];
    case 'sweep':
      return [...open, law(1, 1, 'lf1'), ...SHIFTS.map((z) => dimer(5, 0.0, 0.0, z))];
    case 'col1':
      return [...open, law(1, 0, 'lf1'), ...WARM, ...times(3, steps(8))];
    case 'frame1':
      return [...open, law(1, 0, 'lf1'), ...WARM, bath(0, 60.0, 0.5, { frame: true }), ...times(16, FRAME),
        ...open, ...WARM, bath(0, 60.0, 0.5), WINDOW, ...times(16, FRAME)];
    case 'refuse':
      return [...open, ...REFUSE.map(([s]) => s)];
    default:
      throw new Error(`no script ${nm}`);
  }
}

// run a script: the calls' texts, their records and the instance at its end. on.before(m, i, step) and
// on.after(m, i, step, record) stand round each call, i from 1
export function run(mod, nm, e, on = {}) {
  const m = fresh(mod), recs = [], calls = [];
  for (const s of script(nm)) {
    if (s.w) { s.w(m); continue; }
    calls.push(s.c);
    on.before?.(m, calls.length, s);
    let ret;
    try { ret = s.f(m, e); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    const r = record(m, ret, s.o);
    recs.push(r);
    on.after?.(m, calls.length, s, r);
  }
  return { calls, recs, m };
}
