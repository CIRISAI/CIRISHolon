// The S5k scripts (briefs/BENCH.md B11) on the bench module, one file for the gate, the planted faults, the cost
// and the measuring program: the module's map, the six scripts as lists of calls, a call made on an instance, the
// record after a call and the last state in full (PINS5K_SHAPE.md).
// A call is [name, ...arguments]. Its text is its name and its arguments, integers in decimal and doubles as their
// 64 bits; a script's text is its calls joined by ';' and its FNV-1a 64 is pinned as ops_fnv, so this file and the
// referee's water5k.rs are known to run one program.

// ---- the module's map (src_s5k/00_memory.wat; BENCH.md B1, B2) ----------------------------------------------------
export const PAGES = 1180, MEM_END = PAGES * 65536;
export const CONST5 = 0x1E60000, TERM5 = 0x1E600C0, SCENE1 = 0x1E66000, MOLTYPE5 = 0x1E8F900;
export const R5 = 0x1E90000, V5 = 0x1EAA000, MTYPE5 = 0x1F37000;
export const CLK5 = 0x22E0000, FLOW_END = 0x49B0000;
export const KB5 = 0x49B0000, KBIN5 = 0x49B1000, KICE5 = 0x49B2000;
export const KB_BYTES = 320, KBIN_BYTES = 1536, KICE_BYTES = 4096;
// the header's words the scripts read (SPEC_S5 section 2)
export const H = { n5: 640, scene5: 644, side5: 648, floor5: 656, ceil5: 664, framed5: 688, bath_on5: 728, ekin5: 760 };

// ---- the scripts' numbers ------------------------------------------------------------------------------------------
export const SIDE = 22.0, RISE = 7.62, HEAD = 30.0, DT = 0.0025;
export const NAMES = ['col2', 'zone3', 'two3', 'film6', 'col10', 'refuse'];

const fb = new DataView(new ArrayBuffer(8));
export const f64bits = (x) => { fb.setFloat64(0, x); return fb.getBigUint64(0); };
export const hex64 = (v) => '0x' + BigInt.asUintN(64, BigInt(v)).toString(16).padStart(16, '0');
export const f64hex = (x) => hex64(f64bits(x));

// FNV-1a 64 over len bytes of u8 from `from`, continued from h
export function fnv(u8, from, len, h = 0xcbf29ce484222325n) {
  for (let i = 0; i < len; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[from + i])) * 0x100000001b3n);
  return h;
}
export function fnvText(s) { const u8 = Buffer.from(s, 'utf8'); return fnv(u8, 0, u8.length); }

const col = (nz) => ['column', nz, SIDE, RISE, HEAD, 1];
const rep = (op, n) => Array.from({ length: n }, () => op);
// W of B11: the column warmed from rest, held
const W = () => [['bath', 1, 100.0, 0.05], ['hold', 1], ['steps', 16]];

// refuse's refusals, in order: the call, its return and its code (B9). A call with no code is not refused.
const REFUSE_TAIL = [
  [col(0), 0, 1], [col(11), 0, 1],
  [['break']], [col(2), 0, 6], [['mend']],
  [['column', 2, 10.0, RISE, HEAD, 1], 0, 2], [['column', 2, NaN, RISE, HEAD, 1], 0, 2], [['column', 2, 2.0e6, RISE, HEAD, 1], 0, 2],
  [['column', 2, SIDE, 0.0, HEAD, 1], 0, 3], [['column', 2, SIDE, NaN, HEAD, 1], 0, 3],
  [['column', 2, SIDE, RISE, 5.0, 1], 0, 4], [['column', 2, SIDE, RISE, NaN, 1], 0, 4],
  [['column', 2, SIDE, RISE, HEAD, 0], 0, 5],
  [['zone', 4, 1, 0.0, 5.0, 100.0, DT], -1, 7], [['zone', -1, 1, 0.0, 5.0, 100.0, DT], -1, 7],
  [['zone', 1, 1, 5.0, 5.0, 100.0, DT], -1, 8], [['zone', 1, 1, 5.0, NaN, 100.0, DT], -1, 8],
  [['zone', 1, 1, 0.0, 5.0, 0.0, DT], -1, 9], [['zone', 1, 1, 0.0, 5.0, NaN, DT], -1, 9], [['zone', 1, 1, 0.0, 5.0, 2.0e6, DT], -1, 9],
  [['zone', 1, 1, 0.0, 5.0, 100.0, 0.001], -1, 10], [['zone', 1, 1, 0.0, 5.0, 100.0, NaN], -1, 10],
  [['bins', -1, 0.0, 1.0], -1, 11], [['bins', 65, 0.0, 1.0], -1, 11],
  [['bins', 4, 3.0, 3.0], -1, 12], [['bins', 4, 3.0, NaN], -1, 12],
  [['steps', 1]], [['frame']],
  [['steps', 1], -1, 13], [['steps', 4], -1, 13],
];

// the calls of a script of B11
export function script(name) {
  const v = [['boot'], ['reset']];
  switch (name) {
    case 'col2':
      v.push(col(2), ...W(), ...rep(['steps', 8], 3));
      break;
    case 'zone3':
      v.push(col(3), ...W(), ['bath', 0, 100.0, 0.5],
        ['zone', 0, 1, 0.0, 6.0, 140.0, DT], ['zone', 1, 1, 16.0, 23.0, 60.0, 0.5], ['zone', 2, 1, 8.0, 14.0, 100.0, 1.0e30],
        ['bins', 8, 0.0, 23.0], ...rep(['steps', 1], 8), ...rep(['steps', 8], 4),
        ['zone', 0, 0, 0.0, 6.0, 140.0, DT], ['zone', 1, 0, 16.0, 23.0, 60.0, 0.5], ['zone', 2, 0, 8.0, 14.0, 100.0, 1.0e30],
        ...rep(['steps', 1], 2));
      break;
    case 'two3':
      v.push(col(3), ...W(), ['bath', 0, 100.0, 0.5],
        ['zone', 0, 1, 0.0, 12.0, 200.0, DT], ['zone', 1, 1, 8.0, 23.0, 100.0, DT], ...rep(['steps', 1], 8));
      break;
    case 'film6':
      v.push(['initm'], ['bath', 0, 300.0, 0.5],
        ['zone', 0, 1, -11.0, -7.0, 330.0, DT], ['zone', 1, 1, -3.0, 12.0, 270.0, DT],
        ['bins', 16, -11.0, 5.0], ...rep(['steps', 1], 4), ['steps', 4]);
      break;
    case 'col10':
      v.push(col(10), ...W());
      break;
    case 'refuse':
      v.push(col(2), ...W(), ['zone', 0, 1, 0.0, 6.0, 140.0, DT], ['steps', 1], ...REFUSE_TAIL.map((r) => r[0]));
      break;
    default:
      throw new Error(`no script ${name}`);
  }
  return v;
}

// refuse's refused calls as [the call's number from 1, its return, its code], by this file's own list
export function refused() {
  const first = script('refuse').length - REFUSE_TAIL.length + 1;
  return REFUSE_TAIL.map((r, k) => [first + k, r[1], r[2]]).filter((r) => r[2] !== undefined);
}

export function text(op) {
  const [nm, ...a] = op;
  switch (nm) {
    case 'column': return `column ${a[0]} ${f64hex(a[1])} ${f64hex(a[2])} ${f64hex(a[3])} ${a[4]}`;
    case 'bath': return `bath ${a[0]} ${f64hex(a[1])} ${f64hex(a[2])}`;
    case 'hold': return `hold ${a[0]}`;
    case 'zone': return `zone ${a[0]} ${a[1]} ${f64hex(a[2])} ${f64hex(a[3])} ${f64hex(a[4])} ${f64hex(a[5])}`;
    case 'bins': return `bins ${a[0]} ${f64hex(a[1])} ${f64hex(a[2])}`;
    case 'steps': return `steps ${a[0]}`;
    default: return nm;  // boot, reset, initm, frame, break, mend
  }
}
export const opsText = (ops) => ops.map(text).join(';');

// ---- an instance ---------------------------------------------------------------------------------------------------
// fresh(module): a new instance with its memory's views and the two digests the scripts pass: the ice table's and
// SCENE1's, each this file's own FNV of the module's bytes.
export function fresh(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports;
  const buf = X.memory.buffer, m = { X, buf, u8: new Uint8Array(buf), d: new DataView(buf) };
  m.env = { fnvIce: fnv(m.u8, KICE5, KICE_BYTES), fnv1: fnv(m.u8, SCENE1, 17312), kind0: 0 };
  return m;
}

// a call made on an instance; its return widened to a BigInt (0n where the kernel's call returns nothing)
export function call(m, op) {
  const X = m.X, [nm, ...a] = op, env = m.env;
  switch (nm) {
    case 'boot': X.m_boot(); return 0n;
    case 'reset': X.k_reset(); return 0n;
    case 'column': return BigInt(X.k_column(a[0], a[1], a[2], a[3], BigInt.asIntN(64, a[4] ? env.fnvIce : env.fnvIce ^ 1n)));
    case 'initm': return BigInt(X.m_init_m(6, BigInt.asIntN(64, env.fnv1)));
    case 'bath': X.m_set_bath(a[0], a[1], a[2]); return 0n;
    case 'hold': X.k_hold(a[0]); return 0n;
    case 'zone': return BigInt(X.k_zone(a[0], a[1], a[2], a[3], a[4], a[5]));
    case 'bins': return BigInt(X.k_bins(a[0], a[1], a[2]));
    case 'steps': return BigInt(X.k_steps(a[0]));
    case 'frame': X.m_set_frame(0.0, 0.0, 0.0, 4.0); return 0n;
    // the gate's write into CONST5: the first TERM5 row's kind to 0, and back
    case 'break': env.kind0 = m.d.getInt32(TERM5, true); m.d.setInt32(TERM5, 0, true); return 0n;
    case 'mend': m.d.setInt32(TERM5, env.kind0, true); return 0n;
    default: throw new Error(`no call ${nm}`);
  }
}

const bitsAt = (m, at) => hex64(m.d.getBigUint64(at, true));

// a call's record, in pins5k.json's call_fields' order
export function record(m, ret) {
  const X = m.X;
  return [ret.toString(), X.k_why(), X.k_refusals(), X.m_init_refusals(), hex64(X.m_state_digest()), hex64(X.k_digest()),
    f64hex(X.m_e_pot()), f64hex(X.m_e_kin()), f64hex(X.k_heat(0)), f64hex(X.k_heat(1)), f64hex(X.k_heat(2)), f64hex(X.k_heat(3)), f64hex(X.k_held())];
}

// a script's last state in full, in pins5k.json's shape of `read`
export function readAll(m) {
  const X = m.X, d = m.d, knb = d.getInt32(KB5 + 12, true);
  return {
    n5: X.m_n(), scene5: d.getInt32(H.scene5, true), side5: bitsAt(m, H.side5), floor5: bitsAt(m, H.floor5), ceil5: bitsAt(m, H.ceil5),
    temp: f64hex(X.m_temp()), count: X.k_count().toString(), hold: d.getInt32(KB5 + 8, true),
    zones: [0, 1, 2, 3].map((i) => {
      const z = KB5 + 64 + 64 * i;
      return [d.getInt32(z, true), d.getInt32(z + 4, true), d.getInt32(z + 8, true), bitsAt(m, z + 16), bitsAt(m, z + 24), bitsAt(m, z + 32), bitsAt(m, z + 40), bitsAt(m, z + 48), bitsAt(m, z + 56)];
    }),
    knb, kblo: bitsAt(m, KB5 + 32), kbw: bitsAt(m, KB5 + 40),
    bins: Array.from({ length: Math.max(0, Math.min(knb, 64)) }, (_, b) => {
      const at = KBIN5 + 24 * b;
      return [d.getBigInt64(at, true).toString(), d.getBigInt64(at + 8, true).toString(), bitsAt(m, at + 16)];
    }),
  };
}
