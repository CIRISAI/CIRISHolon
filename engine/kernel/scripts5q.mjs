// The scripts of S5q (briefs/PRICE.md B10), written from the brief, and what runs them on the price module.
// gate5q.mjs reads this file's text of each script against the pins' ops_fnv, so the referee and the gate are
// known to run one program; step_time5q.mjs runs the cost's calls with the same pieces.
// A call is an array: its name, then its arguments. The names and the text are PINS5Q_SHAPE.md's.

// ---- the module's map (src_s5q/00_memory.wat; the header's words are SPEC_S5's) --------------------------
export const PAGES = 1182, MEM_END = PAGES * 65536;
export const HEAD = { ledger_count: 60, n5: 640, side5: 648, framed5: 688, mode5: 692, fcx: 696, fcy: 704, fcz: 712, fhalf: 720, rule5: 928, guard5: 936 };
export const B = {
  LEDGER: 0x10000, MOLTYPE5: 0x1E8F900, R5: 0x1E90000, V5: 0x1EAA000, RELV5: 0x1EDE000, MOL5: 0x1F12000,
  CAND5: 0x1F21000, ORDER5: 0x1F32000, MTYPE5: 0x1F37000,
  FLOW_END: 0x49B0000, QW5: 0x49C0000, QROW5: 0x49C1000, QORD5: 0x49D8000, QEND: 0x49D9680,
};
export const N_MAX = 1440;              // the module's molecules at most: MOL5 holds 1,440 records of 32 bytes
export const GUARD = 1.0e-6;            // LAW(3)'s guard, angstrom
export const NAN_BITS = 0x7FF8000000000000n, BIG = 1.0e160;   // cap5's two words
export const BUDGETS = [72, 144, 216, 288, 360, 432];

// ---- bits and hashes ----------------------------------------------------------------------------------------
const fb = new DataView(new ArrayBuffer(8));
export const u64 = (v) => BigInt.asUintN(64, BigInt(v));
export const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
export const f64bits = (x) => { fb.setFloat64(0, x); return fb.getBigUint64(0); };
export const f64hex = (x) => hex64(f64bits(x));
export const f64of = (hex) => { fb.setBigUint64(0, BigInt(hex)); return fb.getFloat64(0); };
// FNV-1a, 64 bits, held as two 32-bit words: h <- (h xor byte) * (2^40 + 435) mod 2^64
export function fnvNew() { return { hi: 0xcbf29ce4, lo: 0x84222325 }; }
export function fnvFeed(h, u8, n = u8.length) {
  let hi = h.hi, lo = h.lo;
  for (let i = 0; i < n; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435;
    hi = ((hi * 435) + Math.floor(t / 4294967296) + ((lo << 8) >>> 0)) >>> 0;
    lo = t >>> 0;
  }
  h.hi = hi; h.lo = lo;
  return h;
}
export const fnvHexOf = (h) => '0x' + h.hi.toString(16).padStart(8, '0') + h.lo.toString(16).padStart(8, '0');
const b8 = new Uint8Array(8), v8 = new DataView(b8.buffer);
// a link of an arm's chain: the 8 little-endian bytes of a whole number of 64 bits
export function feed64(h, v) { v8.setBigUint64(0, u64(v), true); return fnvFeed(h, b8); }

// ---- the scripts (B10) ----------------------------------------------------------------------------------------
const start = (w) => { const v = [['boot'], ['init'], ['bath', 0, 300.0, 0.5]]; for (let i = 0; i < w; i++) v.push(['frame'], ['drain']); return v; };
const law = (r) => (r === 3 ? [['rule', 3], ['guard', GUARD]] : [['rule', r]]);
const ends = (r) => { const v = [...start(12), ['focus'], ...law(r), ['q', 1, 432], ['use']]; for (let i = 0; i < 16; i++) v.push(['frame'], ['drain'], ['q', 1, 432]); return v; };
const cap = (bits) => [...start(12), ['focus'], ...law(1), ['q', 1, 216], ['poke', bits], ['q', 1, 216]];
export const SCRIPTS = {
  price5: () => {
    const v = [...start(12), ['focus']];
    for (const r of [0, 1, 3]) { v.push(...law(r)); for (const b of BUDGETS) v.push(['q', 0, b], ['m', 1, b], ['q', 1, b]); }
    return v;
  },
  rows5: () => {
    const v = [['boot'], ['initb'], ['bath', 0, 300.0, 0.5]];
    for (let i = 0; i < 3; i++) v.push(['frame'], ['drain']);
    v.push(['focus'], ...law(1), ['q', 1, 216], ...law(3), ['q', 1, 216], ['use'], ['frame'], ['drain'], ['q', 1, 216]);
    return v;
  },
  book5: () => {
    const v = [...start(12), ['focus']];
    for (let k = 0; k < 12; k++) { v.push(['q', 1, 216]); if (k === 0) v.push(['use']); v.push(['frame'], ['drain']); }
    return v;
  },
  ends5a1: () => ends(1),
  ends5a3: () => ends(3),
  ends5u: () => start(28),
  ends5b1: () => [...start(12), ['focus'], ...law(1), ['q', 1, 0]],
  ends5b3: () => [...start(12), ['focus'], ...law(3), ['q', 1, 0]],
  cap5n: () => cap(NAN_BITS),
  cap5b: () => cap(f64bits(BIG)),
  refuse: () => {
    const v = [['boot'], ['q', 1, 216], ['init'], ['bath', 0, 300.0, 0.5]];
    for (let i = 0; i < 12; i++) v.push(['frame'], ['drain']);
    v.push(['focus'], ['q', 2, 216], ['q', -1, 216], ['q', 1, -1], ['q', 2, -1], ['rule', 2], ['q', 1, 216], ['rule', 1], ['q', 1, 216], ['setframe', 6.0], ['q', 1, 216]);
    return v;
  },
};
export const NAMES = ['price5', 'rows5', 'book5', 'ends5a1', 'ends5a3', 'ends5u', 'ends5b1', 'ends5b3', 'cap5n', 'cap5b', 'refuse'];
// refuse's q_alloc calls in order: the return (0: the call is taken and returns its count) and q_why after it
export const REFUSE_CODES = [[-1, 3], [-1, 1], [-1, 1], [-1, 2], [-1, 1], [-1, 5], [0, 5], [-1, 4]];

export function opText(op) {
  switch (op[0]) {
    case 'bath': return `bath ${op[1]} ${f64hex(op[2])} ${f64hex(op[3])}`;
    case 'rule': return `rule ${op[1]}`;
    case 'guard': return `guard ${f64hex(op[1])}`;
    case 'q': return `q ${op[1]} ${op[2]}`;
    case 'm': return `m ${op[1]} ${op[2]}`;
    case 'setframe': return `setframe ${f64hex(op[1])}`;
    case 'poke': return `poke ${hex64(op[1])}`;
    default: return op[0];
  }
}
export const opsText = (ops) => ops.map(opText).join(';');

// ---- a module instance and a call on it --------------------------------------------------------------------------
export function fresh(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports;
  const buf = X.memory.buffer;
  return { X, buf, u8: new Uint8Array(buf), d: new DataView(buf), cz: 0.0 };
}
// cz of FOCUS: the n5 site-0 z summed from 0.0 ascending, divided by n5
export function meanZ(m) {
  const n = m.d.getInt32(HEAD.n5, true);
  let cz = 0.0;
  for (let i = 0; i < n; i++) cz = cz + m.d.getFloat64(B.R5 + 72 * i + 16, true);
  return cz / n;
}
// the call made; its return as a number (0 where the call returns nothing; the candidate written on for poke)
export function runOp(m, op, fnv1) {
  const X = m.X;
  switch (op[0]) {
    case 'boot': X.m_boot(); return 0;
    case 'init': return X.m_init(1, fnv1);
    case 'initb': return X.m_init_b(5, fnv1);
    case 'bath': X.m_set_bath(op[1], op[2], op[3]); return 0;
    case 'frame': return X.m_frame(1);
    case 'drain': return X.m_drain();
    case 'focus': { m.cz = meanZ(m); const h = 0.5 * X.m_side(); X.m_set_focus(h, h, m.cz); return 0; }
    case 'rule': return X.m_set_rule(op[1]);
    case 'guard': return X.m_set_guard(op[1]);
    case 'q': return X.q_alloc(op[1], BigInt(op[2]));
    case 'm': return X.m_alloc(op[1], BigInt(op[2]));
    case 'use': X.m_use_alloc(); return 0;
    case 'setframe': { const c = 0.5 * X.m_side(); X.m_set_frame(c, c, m.cz, op[1]); return 0; }
    case 'poke': {
      const qn = m.d.getInt32(B.QW5 + 16, true);
      let j = -1;
      for (let i = 0; i < qn && j < 0; i++) if (m.d.getInt32(B.QROW5 + 64 * i + 4, true) >= 2) j = i;
      if (j < 0) throw new Error('no candidate of two members or more');
      const first = m.d.getInt32(B.QROW5 + 64 * j, true);
      m.d.setBigUint64(B.V5 + 72 * first, op[1], true);
      return j;
    }
    default: throw new Error(`no call ${op[0]}`);
  }
}

// ---- the arms (B10: worth5 and arms5) ----------------------------------------------------------------------------
export const WORTH5 = { plan: [[1, ['O288', 'O360', 'O432', 'P288', 'P360']], [3, ['O144', 'O216', 'O288', 'O360', 'P144', 'P216', 'P288']]], w0: 810, stride: 40, starts: 20, frames: 32, reads: [1, 2, 4, 8, 16, 32] };
export const ARMS5 = { plan: [[1, ['O288', 'P288']], [3, ['O216', 'P216']]], w0: 10, stride: 40, starts: 2, frames: 8, reads: [1, 2, 4, 8] };

// site 0 of every molecule
export function site0(m) {
  const n = m.d.getInt32(HEAD.n5, true), o = new Float64Array(3 * n);
  for (let q = 0; q < n; q++) for (let a = 0; a < 3; a++) o[3 * q + a] = m.d.getFloat64(B.R5 + 72 * q + 8 * a, true);
  return o;
}
// d(h): the root of the mean over the molecules of the squared distance of site 0, the sum from 0.0 ascending
export function apart(a, u) {
  const n = a.length / 3;
  let acc = 0.0;
  for (let q = 0; q < n; q++) {
    const dx = a[3 * q] - u[3 * q], dy = a[3 * q + 1] - u[3 * q + 1], dz = a[3 * q + 2] - u[3 * q + 2];
    acc = acc + (((dx * dx) + (dy * dy)) + (dz * dz));
  }
  return Math.sqrt(acc / n);
}
// one allocation of an arm: O(B) reads 1 at budget B; P(B) reads the price at the marks O(B)'s rule spends
export function armAlloc(A, kind, budget, chain, cell) {
  const X = A.X;
  const r0 = X.q_alloc(0, BigInt(budget));
  feed64(chain, r0); feed64(chain, X.q_digest());
  if (kind === 'P') {
    const s = X.q_spent(), r1 = X.q_alloc(1, s);
    feed64(chain, r1); feed64(chain, X.q_digest());
    cell.s += Number(s);
    if (X.q_spent() > s) cell.above++;
  }
  cell.allocs++;
  cell.spent += Number(X.q_spent());
  if (X.q_over() > 0n) cell.overs++;
  if (A.d.getInt32(B.QW5 + 60, true) > 0) cell.caps++;
}
// an arm on the instance A, whose memory is U's at a start; uo[k] is U's site 0 after frame reads[k]
export function runArm(A, rule, arm, uo, frames, reads) {
  const X = A.X, kind = arm[0], budget = Number(arm.slice(1));
  if (X.m_set_rule(rule) !== 0) throw new Error(`m_set_rule(${rule}) is refused`);
  if (rule === 3 && X.m_set_guard(GUARD) !== 0) throw new Error('m_set_guard is refused');
  const cz = meanZ(A), half = 0.5 * X.m_side();
  X.m_set_focus(half, half, cz);
  const chain = fnvNew(), cell = { allocs: 0, spent: 0, s: 0, above: 0, overs: 0, caps: 0, reads: [] };
  armAlloc(A, kind, budget, chain, cell);
  X.m_use_alloc();
  for (let h = 1; h <= frames; h++) {
    const r = X.m_frame(1);
    feed64(chain, r); feed64(chain, X.m_state_digest());
    X.m_drain();
    const k = reads.indexOf(h);
    if (k >= 0) cell.reads.push([h, fnvHexOf(chain), f64hex(apart(site0(A), uo[k])), Number(X.q_spent()), Number(X.q_heldmarks()), Number(X.q_over()), Number(X.m_transitions()), f64hex(X.m_work()), X.m_refusals()]);
    if (h < frames) armAlloc(A, kind, budget, chain, cell);
  }
  return cell;
}
// the arms of a plan from the starts of one unframed run of scene 1; the shape is PINS5Q_SHAPE.md's W
export function worthSet(mod, fnv1, set, see) {
  const { plan, w0, stride, starts, frames, reads } = set;
  const U = fresh(mod), A = fresh(mod);
  U.X.m_boot();
  if (U.X.m_init(1, fnv1) !== 1) throw new Error('m_init(1, fnv1) is refused');
  U.X.m_set_bath(0, 300.0, 0.5);
  const out = { w0, stride, starts, frames, reads, u_start: [], u_read: [], rules: plan.map(([rule, arms]) => ({ rule, arms, cells: arms.map(() => []) })) };
  let frame = 0;
  for (let i = 0; i < starts; i++) {
    const w = w0 + stride * i;
    while (frame < w) { U.X.m_frame(1); U.X.m_drain(); frame++; }
    const snap = U.u8.slice();
    out.u_start.push(hex64(U.X.m_state_digest()));
    const uo = [], ur = [];
    for (let h = 1; h <= frames; h++) {
      U.X.m_frame(1); U.X.m_drain(); frame++;
      if (reads.includes(h)) { uo.push(site0(U)); ur.push(hex64(U.X.m_state_digest())); }
    }
    out.u_read.push(ur);
    for (const wr of out.rules) wr.arms.forEach((arm, k) => { A.u8.set(snap); wr.cells[k].push(runArm(A, wr.rule, arm, uo, frames, reads)); });
    if (see) see(i);
  }
  return out;
}
