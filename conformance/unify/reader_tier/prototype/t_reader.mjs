// t_reader.mjs: prototype checks of the reader tier (scratch build), in the family's gate format.
// usage: node t_reader.mjs [reader.wasm] [--only=G-RD2,...] ; exit 0 only if every check is GREEN.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as R from '/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs';

const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const FAMILY = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_relational_simd.wasm';
const args = process.argv.slice(2);
const READER = args.find((a) => !a.startsWith('--')) ?? `${W}/kernel_reader_simd.wasm`;
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const want = (id) => only.length === 0 || only.includes(id);

const load = async (path) => (await WebAssembly.instantiate(readFileSync(path), {})).instance.exports;
const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25, U53 = 2 ** -53;
// the contract's cis (section 3.1), for the read's table
const nearest = (x) => { const t = Math.trunc(x); if (Math.abs(x - t) === 0.5) return 2 * Math.round(x / 2); return Math.round(x); };
function cis(x) { const n = nearest(x * 0.63661977236758134308), r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11, q = (n | 0) & 3, u = r * r; let c = 1, sn = 1; for (let k = 12; k >= 1; k--) { const d = 2 * k; c = 1 - (u * c) / (d * (d - 1)); sn = 1 - (u * sn) / (d * (d + 1)); } let v = [c, r * sn]; if (q & 1) v = [v[1] * -1, v[0]]; if (q & 2) v = [-v[0], -v[1]]; return v; }
let red = 0;
const say = (id, what, ok, num) => { if (!ok) red++; console.log(`${id} ${what}: ${ok ? 'GREEN' : 'RED'} ${num}`); };
const e3 = (x) => Number(x).toExponential(3);
// a gate that throws or traps is that gate RED
const gate = (id, fn) => { if (!want(id)) return; try { fn(); } catch (err) { say(id, 'stopped by an error', false, String(err.message ?? err).slice(0, 120)); } };

const u8 = (e, p, n) => new Uint8Array(e.memory.buffer, p, n);
const f64 = (e, p, n) => new Float64Array(e.memory.buffer, p, n);
const diffBytes = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const f64bytes = (f) => new Uint8Array(f.buffer, f.byteOffset, f.byteLength);
const hdr = (e) => new DataView(e.memory.buffer, e.rd_header_ptr(), 256);
const tier = (e, j) => { const h = hdr(e), o = 64 + 48 * j; return { side: h.getUint32(o, true), hop: h.getUint32(o + 4, true), sub: h.getUint32(o + 8, true), period: h.getUint32(o + 12, true), src: h.getUint32(o + 16, true), dst: h.getUint32(o + 20, true), view: h.getUint32(o + 24, true), ox: h.getUint32(o + 28, true), oy: h.getUint32(o + 32, true), oz: h.getUint32(o + 36, true), vol: h.getUint32(o + 40, true) }; };
const res = (e) => { const h = hdr(e); return [h.getFloat64(32, true), h.getFloat64(40, true), h.getFloat64(48, true), h.getFloat64(56, true)]; };
const field = (e, j) => { const t = tier(e, j); return f64(e, e.rd_field_ptr(j), 12 * t.vol); };
const view = (e, j) => { const t = tier(e, j); return f64(e, e.rd_view_ptr(j), 24 * t.vol); };
const fdField = (e) => f64(e, e.fd_field_ptr(), 12 * e.fd_volume());
const kparams = (e, schedule) => { const rot = f64(e, 0x2e8040, 8), tw = f64(e, 0x2e8000, 6); return { schedule, rot: [rot[0], rot[1], rot[2], rot[4], rot[5], rot[6]], tw: Array.from(tw) }; };
function randomState(L, seed) { const g = R.rng(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; return R.normalize(f); }
function planeWave(L, kappa, seed) {
  const g = R.rng(seed), chi = Array.from({ length: 12 }, () => g() - 0.5), f = new Float64Array(12 * L ** 3);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = Math.cos(ph), s = Math.sin(ph), o = 12 * (x + L * (y + L * z));
    for (let k = 0; k < 6; k++) { const re = chi[2 * k], im = chi[2 * k + 1]; f[o + 2 * k] = re * c - im * s; f[o + 2 * k + 1] = re * s + im * c; }
  }
  return R.normalize(f);
}
const fnv = (bytes) => { let h = 0xcbf29ce484222325n; for (let i = 0; i < bytes.length; i++) { h ^= BigInt(bytes[i]); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; } return h.toString(16).padStart(16, '0'); };

// 2x2 algebra of the walk on a plane wave: a hop is exp(-i kappa_a w sigma_a).
const mul2 = (A, B) => { const m = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], ad = (p, q) => [p[0] + q[0], p[1] + q[1]]; return [ad(m(A[0], B[0]), m(A[1], B[2])), ad(m(A[0], B[1]), m(A[1], B[3])), ad(m(A[2], B[0]), m(A[3], B[2])), ad(m(A[2], B[1]), m(A[3], B[3]))]; };
const hop2 = (axis, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return axis === 0 ? [[c, 0], [0, -s], [0, -s], [c, 0]] : axis === 1 ? [[c, 0], [-s, 0], [s, 0], [c, 0]] : [[c, -s], [0, 0], [0, 0], [c, s]]; };
const walk2 = (kappa, from, to, mult) => { let M = [[1, 0], [0, 0], [0, 0], [1, 0]]; for (let h = from; h < to; h++) { const [a, w] = R.HOPS[h % 15]; M = mul2(hop2(a, mult * kappa[a] * w), M); } return M; };
const opnorm = (A, B) => { let s = 0; for (let i = 0; i < 4; i++) { s += (A[i][0] - B[i][0]) ** 2 + (A[i][1] - B[i][1]) ** 2; } return Math.sqrt(s / 2); };

const DIRS = { '100': [1, 0, 0], '110': [Math.SQRT1_2, Math.SQRT1_2, 0], '111': [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)], '21-1': [2 / Math.sqrt(6), 1 / Math.sqrt(6), -1 / Math.sqrt(6)], '.36.48.8': [0.36, 0.48, 0.8] };

const e = await load(READER);
const fam = await load(FAMILY);

// ---------------------------------------------------------------- G-RD1: the family is unchanged
gate('G-RD1', () => {
  const script = (x, reader) => {
    const out = [];
    out.push(x.rs_init(729, 1), x.rs_beat(0), x.rs_beat(1), x.rs_reduce(), x.rs_scene_marks(2048, 0), x.rs_mark_count(), x.rs_events(), x.rs_pulses(), x.rs_turn());
    out.push(x.fd_init(12, 1, TH, Q, MIX));
    if (reader) { x.rd_init(18, 3, 1, 1, TH, Q, MIX); field(x, 0).set(randomState(18, 8)); x.rd_sync(); }
    out.push(x.fd_set_twist(0.3, -0.7, 1.1));
    fdField(x).set(randomState(12, 7));
    out.push(x.fd_beat(1));
    if (reader) { x.rd_hop(7); x.rd_view(); x.rd_defect(2); x.rd_mode(0, 1, 2, 3, 1); x.rd_kick(0, 2, 0, 1, 0, 0.3, 0.1); x.rd_shift(1, 2, 2, 0); x.rd_encounter(2, 1); x.rd_hop_inv(3); x.rd_set_origin(1, 1, 1, 1); }
    out.push(x.fd_side(), x.fd_volume(), x.fd_field_bytes(), x.fd_field_ptr(), x.fd_beat(1), x.fd_beat_inv(1), x.fd_norm2(), x.fd_copy_norm2(1), x.fd_charge_current(0), x.fd_charge_current(2), x.fd_scene_marks(2048, 0.055));
    return out;
  };
  const a = script(fam, false), b = script(e, true);
  const d = diffBytes(u8(fam, 0, 48 * 65536), u8(e, 0, 48 * 65536));
  const r = a.filter((v, i) => !Object.is(v, b[i])).length;
  say('G-RD1', 'the family is unchanged with reader calls in between: differing bytes on pages 0 to 47, differing returns', d === 0 && r === 0, `${d} ${r}`);
});

// ---------------------------------------------------------------- G-RD2: fifteen hops are one beat
gate('G-RD2', () => {
  let worst = 0, cases = 0, refDiff = 0, invDiff = 0, kept = 0;
  for (const L of [6, 12, 18, 24]) for (const s of [0, 1, 2]) for (const tw of [[0, 0, 0], [0.3, -0.7, 1.1], [1.9, 0.4, -2.2]]) {
    if (e.fd_init(L, s, TH, Q, MIX)) throw new Error('fd_init');
    if (e.rd_init(L, 1, 1, s, TH, Q, MIX)) throw new Error('rd_init');
    e.fd_set_twist(tw[0], tw[1], tw[2]);
    const f = randomState(L, 100 + cases);
    fdField(e).set(f); field(e, 0).set(f);
    const P = kparams(e, s);
    let g = f;
    for (let h = 0; h < 15; h++) {
      const got = e.rd_hop(1);
      if (got !== (h + 1) % 15) refDiff += 1e6;
      g = R.hop(g, L, h, P);
      if (L <= 12 || h === 14) refDiff += diffBytes(f64bytes(g), u8(e, e.rd_field_ptr(0), 96 * L ** 3));
    }
    e.fd_beat(1);
    worst += diffBytes(u8(e, e.fd_field_ptr(), 96 * L ** 3), u8(e, e.rd_field_ptr(0), 96 * L ** 3));
    if (e.fd_side() !== L || e.fd_volume() !== L ** 3 || e.fd_field_bytes() !== 96 * L ** 3) kept++;
    e.fd_beat_inv(1); e.rd_hop_inv(15);
    invDiff += diffBytes(u8(e, e.fd_field_ptr(), 96 * L ** 3), u8(e, e.rd_field_ptr(0), 96 * L ** 3));
    cases++;
  }
  say('G-RD2', `fifteen rd_hop equal fd_beat(1), ${cases} cases: differing bytes forward, backward, against the hop reference, family globals moved`, worst === 0 && invDiff === 0 && refDiff === 0 && kept === 0, `${worst} ${invDiff} ${refDiff} ${kept}`);
});

// ---------------------------------------------------------------- G-RD3: the twin over every export that computes
gate('G-RD3', () => {
  const r = spawnSync(process.execPath, [`${W}/t_twin.mjs`, READER], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = (r.stdout.split('\n').find((l) => l.startsWith('twin of')) ?? 'no line: ' + (r.stderr || '').slice(0, 100));
  const total = (line.match(/total (\d+)/) ?? [])[1] ?? 'none';
  say('G-RD3', 'a twin written in the contract\'s order, trig included, nothing taken from kernel memory, compared after every step on the header, both buffers of every tier, every view, TW, ROT, RDTAB after rd_mode, rd_kick and rd_read, and the records, count and cap after rd_marks: ' + line.replace('twin of the rd_ exports, ', ''), r.status === 0, total);
});

// ---------------------------------------------------------------- G-RD10: the clocks
gate('G-RD10', () => {
  const L = 18;
  e.rd_init(L, 3, 1, 1, TH, Q, MIX);
  const f = randomState(L, 31); field(e, 0).set(f); e.rd_sync();
  const start = [0, 1, 2].map((j) => Float64Array.from(field(e, j)));
  let bad = 0;
  const check = (n) => { for (let j = 0; j < 3; j++) { const t = tier(e, j), p = 3 ** j; if (t.hop !== Math.floor(n / p) % 15 || t.sub !== n % p) bad++; } if (hdr(e).getInt32(8, true) !== Math.floor(n / 15)) bad++; };
  for (let n = 1; n <= 150; n++) { e.rd_hop(1); check(n); }
  e.rd_hop(75); check(225);
  for (let n = 224; n >= 0; n--) { e.rd_hop_inv(1); check(n); }
  let back = 0; for (let j = 0; j < 3; j++) back = Math.max(back, R.maxdiff(field(e, j), start[j])); const back2 = R.dist(field(e, 0), start[0]), bar10 = 2040 * U53;
  e.rd_hop_inv(1); const neg = hdr(e).getInt32(8, true) === -1 && tier(e, 0).hop === 14 && tier(e, 1).hop === 14 && tier(e, 1).sub === 2 && tier(e, 2).sub === 8;
  say('G-RD10', `the clocks over 225 hops out and back: wrong clock words; the return error of tier 0 in 2-norm and the largest component over the three tiers (bar 2040 u = ${e3(bar10)}); the step before zero`, bad === 0 && back2 <= bar10 && back <= bar10 && neg, `${bad} ${e3(back2)} ${e3(back)} ${neg ? 'ok' : 'wrong'}`);
});

// ---------------------------------------------------------------- G-RD4: the driven frame closes
gate('G-RD4', () => {
  let worst = 0, n = 0, ratio = 0, kmax = 0;
  for (const L of [6, 12, 18]) for (const [enc, tw] of [[0, [0, 0, 0]], [1, [0.3, -0.7, 1.1]]]) for (let c = 0; c < 3; c++) {
    e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(tw[0], tw[1], tw[2]);
    field(e, 0).set(randomState(L, 300 + n)); e.rd_sync();
    for (let h = 5 * c; h < 5 * c + 5; h++) {
      const [a, w] = R.HOPS[h];
      if (e.rd_shift(0, a, 3 * w, 0) || e.rd_shift(1, a, w, 0)) throw new Error('rd_shift');
      if (enc && R.fdHit(1, h)) { e.rd_encounter(0, 0); e.rd_encounter(1, 0); }
    }
    e.rd_defect(1); const r = res(e), d = Math.sqrt(r[0] / r[1]), kap = Math.sqrt(r[2] / r[1]); worst = Math.max(worst, d); ratio = Math.max(ratio, d / ((95 * kap + 41) * U53)); kmax = Math.max(kmax, kap); n++;
  }
  say('G-RD4', `the driven frame closes, ${n} cases: largest |view - coarse frame| per unit kept norm, and the largest value over its bar (95 kappa + 41) u, kappa the fine norm over the kept norm (largest kappa ${kmax.toFixed(3)}, bar there ${e3((95 * kmax + 41) * U53)})`, ratio <= 1, `${e3(worst)} ${ratio.toFixed(4)}`);
});

// ---------------------------------------------------------------- G-RD5: the third-order law on twisted plane waves
gate('G-RD5', () => {
  const L = 18; let worst = 0, n = 0, ratio = 0, dmax = 0; const rows = [];
  for (const [name, dir] of Object.entries(DIRS)) for (const r of [0.4, 0.1, 0.0125]) {
    const kappa = dir.map((v) => v * r);
    e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L);
    field(e, 0).set(planeWave(L, kappa, 500 + n)); e.rd_sync(); e.rd_hop(15); e.rd_defect(1);
    const q = res(e), d = Math.sqrt(q[0] / q[1]), alg = opnorm(walk2(kappa, 0, 15, 1), walk2(kappa, 0, 5, 3));
    worst = Math.max(worst, Math.abs(d - alg)); ratio = Math.max(ratio, Math.abs(d - alg) / ((560 + 1306 * alg) * U53)); dmax = Math.max(dmax, alg); n++;
    if (r === 0.0125) rows.push(`${name}:${(d / r ** 3).toFixed(4)}`);
  }
  // the reader begins inside the beat: rd_hop(p) on the zero field, then the plane wave, rd_sync, fifteen hops
  let n2 = 0; const inside = [];
  for (let p = 1; p < 15; p++) for (const [name, dir] of Object.entries(DIRS)) for (const r of [0.4, 0.1, 0.0125]) {
    const kappa = dir.map((v) => v * r);
    e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); e.rd_hop(p);
    field(e, 0).set(planeWave(L, kappa, 600 + n2)); e.rd_sync(); e.rd_hop(15); e.rd_defect(1);
    const q = res(e), d = Math.sqrt(q[0] / q[1]), alg = opnorm(walk2(kappa, p, p + 15, 1), walk2(kappa, 0, 5, 3));
    worst = Math.max(worst, Math.abs(d - alg)); ratio = Math.max(ratio, Math.abs(d - alg) / ((560 + 1306 * alg) * U53)); dmax = Math.max(dmax, alg); n2++;
    if (r === 0.0125 && name === '.36.48.8') inside.push(`${p}:${(d / r ** 2).toFixed(4)}`);
  }
  say('G-RD5', `the third-order law, ${n} twisted plane waves on 18 -> 6 synced at hop 0 and ${n2} synced at hops 1 to 14: largest |lattice - algebra|, and the largest value over its bar (560 + 1306 d) u (${e3(560 * U53)} at d = 0, ${e3((560 + 1306 * dmax) * U53)} at the largest d ${dmax.toFixed(4)}); d/r^3 at r 0.0125, sync at hop 0: ${rows.join(' ')}; d/r^2 at r 0.0125 on (0.36,0.48,0.8), sync at hop p: ${inside.join(' ')}`, ratio <= 1, `${e3(worst)} ${ratio.toFixed(4)}`);
  // frames in turn over three beats, and two tiers stacked
  const turn = [];
  for (const name of ['110', '111']) { const r = 0.0125, kappa = DIRS[name].map((v) => v * r); e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); field(e, 0).set(planeWave(L, kappa, 77)); e.rd_sync(); e.rd_hop(45); e.rd_defect(1); const q = res(e), d = Math.sqrt(q[0] / q[1]), alg = opnorm(walk2(kappa, 0, 45, 1), walk2(kappa, 0, 15, 3)); turn.push(`${name}:${(d / r ** 3).toFixed(2)}(${e3(Math.abs(d - alg))})`); }
  const stack = [];
  for (const r of [0.02, 0.01, 0.005]) { const kappa = DIRS['.36.48.8'].map((v) => v * r); e.rd_init(L, 3, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); field(e, 0).set(planeWave(L, kappa, 78)); e.rd_sync(); e.rd_hop(45); e.rd_defect(2); const q = res(e), d = Math.sqrt(q[0] / q[1]), alg = opnorm(walk2(kappa, 0, 45, 1), walk2(kappa, 0, 5, 9)); stack.push(`${r}:${(d / r ** 3).toFixed(2)}(${e3(Math.abs(d - alg))})`); }
  console.log(`G-RD5 note three beats in turn d/r^3 at r 0.0125 ${turn.join(' ')}; two tiers 18 -> 6 -> 2 on (0.36,0.48,0.8) d/r^3 ${stack.join(' ')}`);
  const ord = [];
  for (const p of [0, 1, 2, 5, 7, 10]) { const ds = []; for (const r of [0.025, 0.0125, 0.00625]) { const kappa = DIRS['.36.48.8'].map((v) => v * r); e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); field(e, 0).set(planeWave(L, kappa, 79)); e.rd_hop(p); e.rd_sync(); e.rd_hop(15); e.rd_defect(1); const q = res(e); ds.push(Math.sqrt(q[0] / q[1])); } ord.push(`${p}:${Math.log2(ds[0] / ds[1]).toFixed(3)},${Math.log2(ds[1] / ds[2]).toFixed(3)}`); }
  console.log(`G-RD5 note the order of the defect in r (log2 of the ratio at r 0.025/0.0125, 0.0125/0.00625) by sync hop: ${ord.join(' ')}`);
});

// ---------------------------------------------------------------- G-RD6: the view and its ledger
gate('G-RD6', () => {
  const L = 18;
  e.rd_init(L, 3, 0, 1, TH, Q, MIX);
  const f = randomState(L, 900); field(e, 0).set(f); e.rd_view();
  const ref = R.reduce27(f, L), v1 = view(e, 1); let d1 = 0;
  for (let I = 0; I < ref.Lc ** 3; I++) {
    d1 += diffBytes(f64bytes(ref.a.subarray(12 * I, 12 * I + 12)), f64bytes(v1.subarray(24 * I, 24 * I + 12)));
    d1 += diffBytes(f64bytes(ref.W.subarray(6 * I, 6 * I + 6)), f64bytes(v1.subarray(24 * I + 12, 24 * I + 18)));
    d1 += diffBytes(f64bytes(ref.D.subarray(6 * I, 6 * I + 6)), f64bytes(v1.subarray(24 * I + 18, 24 * I + 24)));
  }
  const tot = (v) => { let a = 0, w = 0, d = 0; for (let I = 0; I < v.length / 24; I++) { for (let k = 0; k < 12; k++) a += v[24 * I + k] ** 2; for (let k = 0; k < 6; k++) { w += v[24 * I + 12 + k]; d += v[24 * I + 18 + k]; } } return [a, w, d]; };
  const t1 = tot(view(e, 1)), t2 = tot(view(e, 2));
  let led = Math.max(Math.abs(t1[1] - 1), Math.abs(t2[1] - 1), Math.abs(t1[0] + t1[2] - t1[1]), Math.abs(t2[0] + t2[2] - t2[1]));
  // one site keeps 1/27, then 1/729
  e.rd_init(L, 3, 0, 1, TH, Q, MIX); const one = new Float64Array(12 * L ** 3); one[12 * (9 + L * (9 + L * 9))] = 1; field(e, 0).set(one); e.rd_view();
  const s1 = tot(view(e, 1)), s2 = tot(view(e, 2)); const site1 = Math.max(Math.abs(s1[0] - 1 / 27), Math.abs(s2[0] - 1 / 729), Math.abs(s1[2] - 26 / 27), Math.abs(s2[2] - 728 / 729));
  // a plane wave discards 1 - prod ((1 + 2 cos kappa)/3)^2
  const kappa = [0.036, 0.048, 0.08]; e.rd_init(L, 3, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); field(e, 0).set(planeWave(L, kappa, 901)); e.rd_view();
  const p1 = tot(view(e, 1)), p2 = tot(view(e, 2)); const form = (m) => kappa.reduce((acc, k) => acc * ((1 + 2 * Math.cos(m * k)) / 3) ** 2, 1);
  led = Math.max(led, Math.abs(p1[2] - (1 - form(1))), Math.abs(p2[2] - (1 - form(1) * form(3))));
  // an origin is a translation
  let org = 0, orgW = 0;
  { const o = [1, 2, 0], tw = [0.3, -0.7, 1.1]; e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(tw[0], tw[1], tw[2]); const g = randomState(L, 902); field(e, 0).set(g); e.rd_set_origin(1, o[0], o[1], o[2]); e.rd_view(); const got = Float64Array.from(view(e, 1));
    const T = f64(e, 0x2e8000, 6), h = new Float64Array(g.length);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const c = [x + o[0], y + o[1], z + o[2]], wr = c.map((v) => v >= L); const s = (wr[0] ? c[0] - L : c[0]) + L * ((wr[1] ? c[1] - L : c[1]) + L * (wr[2] ? c[2] - L : c[2])), d = x + L * (y + L * z);
      for (let k = 0; k < 6; k++) { let re = g[12 * s + 2 * k], im = g[12 * s + 2 * k + 1]; for (let a = 0; a < 3; a++) if (wr[a]) { const nr = re * T[2 * a] + (-im) * T[2 * a + 1], ni = im * T[2 * a] + re * T[2 * a + 1]; re = nr; im = ni; } h[12 * d + 2 * k] = re; h[12 * d + 2 * k + 1] = im; } }
    e.rd_set_origin(1, 0, 0, 0); field(e, 0).set(h); e.rd_view(); const want2 = view(e, 1);
    for (let I = 0; I < got.length / 24; I++) { org += diffBytes(f64bytes(got.subarray(24 * I, 24 * I + 12)), f64bytes(want2.subarray(24 * I, 24 * I + 12))); for (let k = 12; k < 18; k++) orgW = Math.max(orgW, Math.abs(got[24 * I + k] - want2[24 * I + k]) / (want2[24 * I + k] * U53)); }
  }
  const barField = (13 * L ** 3 + 124) * U53;
  say('G-RD6', `the view: differing bytes against reduce27 at tier 1; the whole-field ledger (bar (13 V + 124) u = ${e3(barField)}); one site keeps 1/27 then 1/729 (bar 2 u = ${e3(2 * U53)}); an origin as a translation: differing amplitude bytes, and the largest W difference in units of u W (bar 108)`, d1 === 0 && led <= barField && site1 <= 2 * U53 && org === 0 && orgW <= 108, `${d1} ${e3(led)} ${e3(site1)} ${org} ${orgW.toFixed(2)}`);
});

// ---------------------------------------------------------------- G-RD7: the kick and the mode read
gate('G-RD7', () => {
  const L = 12; let worst = 0;
  // norm kept, and the kick undone, each axis
  let back = 0;
  const scw = (v, o, k) => (v[o + 2 * k] ** 2 + v[o + 2 * k + 1] ** 2) + (v[o + 6 + 2 * k] ** 2 + v[o + 7 + 2 * k] ** 2);
  for (let a = 0; a < 3; a++) { e.rd_init(L, 1, 0, 1, TH, Q, MIX); const f = randomState(L, 40 + a); field(e, 0).set(f); if (e.rd_kick(0, a, 1, -2, 3, 0.37, 0.2)) throw new Error('rd_kick'); const g = Float64Array.from(field(e, 0));
    for (let o = 0; o < f.length; o += 12) for (let k = 0; k < 3; k++) { const w0 = scw(f, o, k), w1 = scw(g, o, k); worst = Math.max(worst, Math.abs(w1 - w0) / (w0 * U53)); }
    if (R.maxdiff(g, f) < 1e-3) worst = 1e9;
    e.rd_kick(0, a, 1, -2, 3, -0.37, 0.2); const b = field(e, 0);
    for (let o = 0; o < f.length; o += 12) for (let k = 0; k < 3; k++) { const amp = Math.sqrt(scw(f, o, k)); for (const i of [2 * k, 2 * k + 1, 6 + 2 * k, 7 + 2 * k]) back = Math.max(back, Math.abs(b[o + i] - f[o + i]) / (amp * U53)); } }
  // mode zero equals the family's totals
  let tot = 0, share = 0;
  { const f = randomState(L, 50); e.fd_init(L, 1, TH, Q, MIX); e.rd_init(L, 1, 0, 1, TH, Q, MIX); fdField(e).set(f); field(e, 0).set(f);
    for (let a = 0; a < 3; a++) { e.rd_mode(0, 0, 0, 0, a); const q = res(e), V = L ** 3; const d0 = Math.abs(q[0] - e.fd_norm2()), d2 = Math.abs(q[2] - e.fd_charge_current(a)); tot = Math.max(tot, d0, d2); share = Math.max(share, d0 / ((7 * V + 5) * U53), d2 / ((a === 2 ? 4 * V + 6 : 4 * V + 4) * U53)); if (!(Object.is(q[1], 0) && Object.is(q[3], 0))) share = Infinity; } }
  // a density wave reads one half; a sine reads -i/2
  let wave = 0;
  for (const [m, sine] of [[[1, 0, 0], 0], [[0, 2, 0], 1], [[1, 1, -1], 0]]) { e.rd_init(L, 1, 0, 1, TH, Q, MIX); const f = new Float64Array(12 * L ** 3);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const th = 2 * Math.PI * (m[0] * x + m[1] * y + m[2] * z) / L; f[12 * (x + L * (y + L * z)) + 2] = Math.sqrt((1 + (sine ? Math.sin(th) : Math.cos(th))) / L ** 3); }
    field(e, 0).set(f); e.rd_mode(0, m[0], m[1], m[2], 2); const q = res(e); wave = Math.max(wave, Math.abs(q[0] - (sine ? 0 : 0.5)), Math.abs(q[1] - (sine ? -0.5 : 0)), Math.abs(q[2] - q[0]), Math.abs(q[3] - q[1])); }
  // the Bessel identity: a uniform spin along x, kicked about z with the wave (0,1,0), reads -J1(2s) in the spin along y
  const Jn = (n, z) => { let term = 1; for (let k = 1; k <= n; k++) term *= (z / 2) / k; let sum = term; for (let k = 1; k < 40; k++) { term *= -(z * z / 4) / (k * (k + n)); sum += term; } return sum; };
  // on a side of 12 the harmonics 11 and 13 fold onto 1: the sum reads J1 - J11 + J13
  const J1 = (z) => Jn(1, z) - Jn(11, z) + Jn(13, z);
  let bes = 0;
  for (const s of [0.1, 0.4]) { e.rd_init(L, 1, 0, 1, TH, Q, MIX); const f = new Float64Array(12 * L ** 3), amp = Math.sqrt(0.5 / L ** 3); for (let i = 0; i < L ** 3; i++) { f[12 * i] = amp; f[12 * i + 6] = amp; } field(e, 0).set(f); e.rd_kick(0, 2, 0, 1, 0, s, 0);
    e.rd_mode(0, 0, 1, 0, 1); let q = res(e); bes = Math.max(bes, Math.abs(q[2] + J1(2 * s)), Math.abs(q[3]), Math.abs(q[0]), Math.abs(q[1]));
    e.rd_mode(0, 0, 0, 0, 0); q = res(e); bes = Math.max(bes, Math.abs(q[2] - (Jn(0, 2 * s) + 2 * Jn(12, 2 * s)))); }
  // axes x and y against the same identity, turned: spin along y kicked about x reads -J1 in the spin along z; spin along z kicked about y reads -J1 in the spin along x
  let ax = 0;
  { const s = 0.3, amp = Math.sqrt(0.5 / L ** 3);
    e.rd_init(L, 1, 0, 1, TH, Q, MIX); let f = new Float64Array(12 * L ** 3); for (let i = 0; i < L ** 3; i++) { f[12 * i] = amp; f[12 * i + 7] = amp; } field(e, 0).set(f); e.rd_kick(0, 0, 0, 0, 1, s, 0); e.rd_mode(0, 0, 0, 1, 2); let q = res(e); ax = Math.max(ax, Math.abs(q[2] + J1(2 * s)), Math.abs(q[3]));
    e.rd_init(L, 1, 0, 1, TH, Q, MIX); f = new Float64Array(12 * L ** 3); for (let i = 0; i < L ** 3; i++) { f[12 * i] = Math.sqrt(1 / L ** 3); } field(e, 0).set(f); e.rd_kick(0, 1, 1, 0, 0, s, 0); e.rd_mode(0, 1, 0, 0, 0); q = res(e); ax = Math.max(ax, Math.abs(q[2] + J1(2 * s)), Math.abs(q[3])); }
  const V = L ** 3, barWave = (V + 51) * U53, barBes = (V + 55) * U53;
  say('G-RD7', `the kick and the mode read: the weight of a site and copy kept by a kick, in units of u times the weight (bar 23); a kick undone, in units of u times the 2-norm of the site and copy (bar 17); mode zero against the family's totals, the largest difference (res0 (7 V + 5) u = ${e3((7 * V + 5) * U53)}, res2 (4 V + 4) u = ${e3((4 * V + 4) * U53)} and (4 V + 6) u along z; res1 and res3 zero on bits); density waves (bar (V + 51) u = ${e3(barWave)}), the Bessel identity about z, about x and y (bar (V + 55) u = ${e3(barBes)} each)`, worst <= 23 && back <= 17 && share <= 1 && wave <= barWave && bes <= barBes && ax <= barBes, `${worst.toFixed(2)} ${back.toFixed(2)} ${e3(tot)} ${e3(wave)} ${e3(bes)} ${e3(ax)}`);
});

// ---------------------------------------------------------------- G-RD8: the marks
gate('G-RD8', () => {
  const L = 18; let bad = 0, litWant = 0, litBad = 0; const notes = [];
  const marks = (n) => { const p = e.rs_marks_ptr(), dv = new DataView(e.memory.buffer, p, 52 * n), out = []; for (let i = 0; i < n; i++) { const b = 52 * i; out.push({ pos: [dv.getFloat32(b, true), dv.getFloat32(b + 4, true), dv.getFloat32(b + 8, true)], size: [dv.getFloat32(b + 12, true), dv.getFloat32(b + 16, true), dv.getFloat32(b + 20, true)], aux: [dv.getFloat32(b + 24, true), dv.getFloat32(b + 28, true), dv.getFloat32(b + 32, true)], angle: dv.getFloat32(b + 36, true), rgba: [dv.getUint8(b + 40), dv.getUint8(b + 41), dv.getUint8(b + 42), dv.getUint8(b + 43)], tag: dv.getUint32(b + 44, true), kind: dv.getUint8(b + 48), detail: dv.getUint8(b + 49), flags: dv.getUint8(b + 50), variant: dv.getUint8(b + 51) }); } return out; };
  const COL = [[0x38, 0xbd, 0xf8, 255], [0xf5, 0x9e, 0x0b, 255], [0x34, 0xd3, 0x99, 255]], ROSE = [0xf4, 0x3f, 0x5e, 255];
  const copyW = (v, o) => [0, 1, 2].map((c) => (v[o + 2 * c] ** 2 + v[o + 2 * c + 1] ** 2) + (v[o + 6 + 2 * c] ** 2 + v[o + 6 + 2 * c + 1] ** 2));
  const expect = (j, what, cap, scale) => {
    const t = tier(e, j), Lj = t.side, stride = what === 0 ? 12 : 24, v = what === 0 ? field(e, j) : view(e, j), rows = [];
    for (let s = 0; s < t.vol; s++) { const c = copyW(v, stride * s), kept = c[0] + (c[1] + c[2]); let fine = 0, lost = 0; if (what) { fine = v[24 * s + 12]; lost = v[24 * s + 18]; for (let k = 1; k < 6; k++) { fine += v[24 * s + 12 + k]; lost += v[24 * s + 18 + k]; } } const w = what === 2 ? lost : kept; if (w > 1e-8) rows.push({ s, w, c, kept, fine, lost }); }
    litWant = rows.length;
    rows.sort((a, b) => (b.w - a.w) || (a.s - b.s));
    let O = [0, 0, 0], p3 = 1; for (let i = 1; i <= j; i++) { const ti = tier(e, i); O = [O[0] + p3 * ti.ox, O[1] + p3 * ti.oy, O[2] + p3 * ti.oz]; p3 *= 3; }
    const inv = 1 / tier(e, 0).side, half = 0.5 * t.period, edge = t.period * inv;
    const cut = rows.slice(0, Math.min(cap, 2048)), fl = cut.length > 512 ? 2 : 0;
    return cut.map((r) => { const x = r.s % Lj, y = Math.floor(r.s / Lj) % Lj, z = Math.floor(r.s / (Lj * Lj)); const pos = [x, y, z].map((q, a) => { let p = ((t.period * q + O[a]) + half) * inv - 0.5; if (p >= 0.5) p -= 1; return Math.fround(p); });
      const rgba = what === 2 ? ROSE : (r.c[0] >= r.c[1] && r.c[0] >= r.c[2]) ? COL[0] : (r.c[1] >= r.c[2] ? COL[1] : COL[2]);
      return { pos, size: [Math.fround(Math.sqrt(r.w) * scale), Math.fround(edge), 0], aux: [Math.fround(r.kept), Math.fround(r.fine), Math.fround(r.lost)], angle: 0, rgba, tag: r.s + 1, kind: 7, detail: j, flags: fl, variant: 0 }; });
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const run = (j, what, cap, scale, label) => { const n = e.rd_marks(cap, j, what, scale), got = marks(n), exp = expect(j, what, cap, scale); let d = n === exp.length && e.rs_mark_count() === n ? 0 : 1; for (let i = 0; i < Math.min(got.length, exp.length); i++) if (!same(got[i], exp[i])) d++; bad += d; const lit = hdr(e).getUint32(16, true); if (lit !== litWant) litBad++; notes.push(`${label}:${n}/${lit}`); return got; };
  // a random field with a twist-free origin; three tiers
  e.rd_init(L, 3, 0, 1, TH, Q, MIX); const f = randomState(L, 60);
  // make ties: four sites with one equal weight, and a heavy one in each copy
  for (const s of [5, 700, 701, 4000]) { for (let k = 0; k < 12; k++) f[12 * s + k] = 0; f[12 * s + 2] = 0.25; }
  f[12 * 3000] = 0.5; f[12 * 3001 + 4] = 0.4; f[12 * 17 + 8] = 0.3;
  field(e, 0).set(f); e.rd_set_origin(1, 1, 0, 2); e.rd_set_origin(2, 2, 1, 0); e.rd_view();
  const g0 = run(0, 0, 64, 0.055, 'tier0');
  run(0, 0, 5000, 0.055, 'tier0-cap'); run(0, 0, 512, 0.055, 'edge512'); run(0, 0, 513, 0.055, 'edge513');
  run(1, 1, 2048, 0.1, 'view1'); run(1, 2, 100, 0.1, 'price1'); run(2, 1, 2048, 0.1, 'view2'); run(2, 2, 3, 0.1, 'price2'); e.rd_sync(); e.rd_hop(4); run(1, 0, 2048, 0.1, 'own1'); run(2, 0, 2048, 0.1, 'own2');
  run(0, 0, 0, 0.055, 'cap0');
  const none = e.rd_marks(10, 3, 0, 1) + e.rd_marks(10, 0, 1, 1) + e.rd_marks(10, 1, 3, 1) + hdr(e).getUint32(16, true);
  // floor: an empty field writes nothing
  e.rd_init(L, 2, 0, 1, TH, Q, MIX); const empty = e.rd_marks(10, 0, 0, 1);
  // (e) a host appends records through the family's rs_put52 while the count is below the cap
  let appendBad = 0; const appendNotes = [];
  const line = (i) => [2, -0.5 + 0.01 * i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 * i, -0.5, 0, 0xffc7b08f | 0, 0, 0, 0, 0];
  const lineBad = (off, i) => { const d = new DataView(e.memory.buffer), fr = Math.fround, want = [fr(-0.5 + 0.01 * i), fr(0.5), fr(-0.5), fr(0.004), 0, 0, fr(0.5), fr(0.5 - 0.02 * i), fr(-0.5), 0]; let b = 0; for (let q = 0; q < 10; q++) if (d.getFloat32(off + 4 * q, true) !== want[q]) b++; if (d.getUint32(off + 40, true) !== 0xffc7b08f || d.getInt32(off + 44, true) !== 0 || d.getUint32(off + 48, true) !== 2) b++; return b; };
  const append = (fill, cap, j, what, scale, wantN, wantA) => { e.rd_init(L, 3, 0, 1, TH, Q, MIX); field(e, 0).set(fill); e.rd_view(); const n = e.rd_marks(cap, j, what, scale), p = e.rs_marks_ptr(), before = u8(e, p, 52 * n).slice(); let a = 0; for (let i = 0; i < 12; i++) a += e.rs_put52(...line(i)); const end = e.rs_marks_end(), after = u8(e, p, 52 * n); let moved = 0; for (let i = 0; i < 52 * n; i++) if (after[i] !== before[i]) moved++; let wrong = 0; for (let i = 0; i < a; i++) wrong += lineBad(p + 52 * (n + i), i); if (!(n === wantN && a === wantA && end === n + a && e.rs_mark_count() === n + a && moved === 0 && wrong === 0)) appendBad++; appendNotes.push(n + '+' + a); };
  const five = new Float64Array(12 * L * L * L); for (const s of [5, 700, 701, 4000, 3000]) five[12 * s] = 0.4;
  const rnd = randomState(L, 61);
  append(rnd, 228, 1, 1, 0.1, 216, 12); append(rnd, 216, 1, 1, 0.1, 216, 0); append(rnd, 220, 1, 1, 0.1, 216, 4); append(five, 64, 0, 0, 0.055, 5, 12); append(five, 14, 0, 0, 0.055, 5, 9); append(rnd, 2048, 2, 1, 0.1, 8, 12);
  say('G-RD8', `the marks against the rule (written/lit: ${notes.join(' ')}): wrong marks, wrong counts of lit sites, marks from a tier or a kind that does not exist, marks from an empty field, host appends through rs_put52 not as stated (written+appended ${appendNotes.join(' ')}); first tags ${g0.slice(0, 7).map((m) => m.tag).join(',')}`, bad === 0 && litBad === 0 && none === 0 && empty === 0 && appendBad === 0, `${bad} ${litBad} ${none} ${empty} ${appendBad}`);
});

// ---------------------------------------------------------------- G-RD9: a read does not move the walk
gate('G-RD9', () => {
  const L = 18; e.fd_init(12, 1, TH, Q, MIX); fdField(e).set(randomState(12, 71));
  e.rd_init(L, 3, 1, 1, TH, Q, MIX); field(e, 0).set(randomState(L, 70)); e.rd_sync(); e.rd_hop(7);
  const walkBytes = () => { const parts = [u8(e, 0x300000, 16), u8(e, 0x300014, 12), u8(e, 0x300040, 192)]; for (let j = 0; j < 3; j++) { const t = tier(e, j); parts.push(u8(e, t.src, 96 * t.vol), u8(e, t.dst, 96 * t.vol)); } return parts.map(fnv).join(''); };
  const famBytes = () => fnv(u8(e, 0x40000, 0x2c0000)) + fnv(u8(e, 0, 16)) + fnv(u8(e, 24, 0x15000 - 24));
  const viewBytes = () => [1, 2].map((j) => fnv(u8(e, tier(e, j).view, 192 * tier(e, j).vol))).join('');
  const w0 = walkBytes(), f0 = famBytes(); let moved = 0;
  e.rd_view(); const v0 = viewBytes(); if (walkBytes() !== w0 || famBytes() !== f0) moved++;
  e.rd_defect(1); e.rd_defect(2); if (walkBytes() !== w0 || famBytes() !== f0 || viewBytes() !== v0) moved++;
  e.rd_mode(0, 1, 2, 3, 0); e.rd_mode(2, 1, 0, 0, 2); if (walkBytes() !== w0 || famBytes() !== f0 || viewBytes() !== v0) moved++;
  e.rd_marks(2048, 0, 0, 0.05); e.rd_marks(2048, 1, 1, 0.05); e.rd_marks(2048, 2, 2, 0.05); if (walkBytes() !== w0 || famBytes() !== f0 || viewBytes() !== v0) moved++;
  // and the walk does not depend on the reads: the same hops with and without reads in between
  e.rd_hop(8); const withReads = walkBytes();
  e.rd_init(L, 3, 1, 1, TH, Q, MIX); field(e, 0).set(randomState(L, 70)); e.rd_sync(); e.rd_hop(15); const without = walkBytes();
  say('G-RD9', 'a view, a price, a mode read and a draw move nothing (no field, no clock, no family byte): calls that moved something, walk with these calls against walk without', moved === 0 && withReads === without, `${moved} ${withReads === without ? 'equal' : 'differ'}`);
});

// ---------------------------------------------------------------- G-RD11: refusals
gate('G-RD11', () => {
  const codes = [e.rd_init(1, 1, 0, 1, TH, Q, MIX), e.rd_init(56, 1, 0, 1, TH, Q, MIX), e.rd_init(7, 1, 0, 1, TH, Q, MIX), e.rd_init(12, 0, 0, 1, TH, Q, MIX), e.rd_init(12, 5, 0, 1, TH, Q, MIX), e.rd_init(12, 3, 0, 1, TH, Q, MIX), e.rd_init(12, 2, 4, 1, TH, Q, MIX), e.rd_init(12, 2, 0, 3, TH, Q, MIX), e.rd_init(12, 2, 0, 1, 1e101, Q, MIX), e.rd_init(12, 2, 0, 1, 1e7, 1, MIX), e.rd_init(54, 4, 15, 2, TH, Q, MIX)];
  const want2 = [1, 1, 1, 2, 2, 2, 3, 4, 5, 5, 0];
  const more = [e.rd_set_origin(0, 0, 0, 0), e.rd_set_origin(4, 0, 0, 0), e.rd_set_origin(1, 3, 0, 0), e.rd_set_origin(3, 2, 2, 2), e.rd_shift(4, 0, 1, 0), e.rd_shift(0, 3, 1, 0), e.rd_shift(0, 0, 0, 0), e.rd_shift(3, 0, 3, 0), e.rd_shift(0, 0, 54, 2), e.rd_encounter(4, 0), e.rd_encounter(0, 2), e.rd_defect(0), e.rd_defect(4), e.rd_mode(4, 0, 0, 0, 0), e.rd_mode(0, 0, 0, 0, 3), e.rd_kick(4, 0, 0, 0, 0, 0.1, 0), e.rd_kick(0, 3, 0, 0, 0, 0.1, 0), e.rd_kick(0, 0, 0, 0, 0, 1e7, 0), e.rd_field_ptr(4), e.rd_view_ptr(4), e.rd_view_ptr(0), e.rd_read(4, 1, 1, 1, 0.1), e.rd_read(0, 0, 0, 0, 0.1), e.rd_read(0, 1e101, 0, 0, 0.1), e.rd_read(0, NaN, 0, 1, 0.1), e.rd_read(0, 1, 0, 0, 1e7), e.rd_read(0, 1e-160, 0, 0, 0.3), e.rd_read(3, 1, 1, 1, 0.1), e.rd_hopcode(15), e.rd_hopcode(-1)];
  const want3 = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 1, 2, 2, 2, 2, 2, 0, -1, -1];
  const table = Array.from({ length: 15 }, (_, p) => e.rd_hopcode(p)), tableBad = table.filter((c, p) => c !== 4 * R.HOPS[p][0] + R.HOPS[p][1]).length;
  const bad = codes.filter((c, i) => c !== want2[i]).length + more.filter((c, i) => c !== want3[i]).length + tableBad;
  const h = hdr(e); const magic = h.getUint32(0, true) === 0x31304452 && h.getUint32(4, true) === 4 && tier(e, 3).side === 2 && tier(e, 3).period === 27 && tier(e, 0).vol === 157464;
  say('G-RD11', 'the refusals and the header of the largest stack (54 -> 18 -> 6 -> 2): wrong codes, header', bad === 0 && magic, `${bad} ${magic ? 'ok' : 'wrong'} [${codes.join(',')}] [${more.join(',')}]`);
});

// ---------------------------------------------------------------- G-RD13: the read as one reader branch sees it
gate('G-RD13', () => {
  const U = 2 ** -53, L = 12, V = L ** 3; e.rd_init(L, 1, 0, 1, 0, Q, 0); const f0 = randomState(L, 130); field(e, 0).set(f0);
  const n = [0.3, -1.1, 0.7], ang = 0.37; const code = e.rd_read(0, n[0], n[1], n[2], ang); const got = field(e, 0).slice();
  // (a) bit for bit against the contract's order, the table's cosine, sine and axis taken as data
  const tb = f64(e, 0x301000, 5), rr = Math.sqrt((n[0] * n[0] + n[1] * n[1]) + n[2] * n[2]), [co, si] = cis(ang), ax = n[0] / rr, ay = n[1] / rr, az = n[2] / rr; const twin = new Float64Array(f0.length);
  const tabBytes = diffBytes(f64bytes(Float64Array.from(tb)), f64bytes(new Float64Array([co, si, ax, ay, az])));
  const cmul = (a, b) => [a[0] * b[0] + (-a[1]) * b[1], a[1] * b[0] + a[0] * b[1]];
  for (let o = 0; o < f0.length; o += 12) for (let k = 0; k < 3; k++) { const u = [f0[o + 2 * k], f0[o + 2 * k + 1]], d = [f0[o + 6 + 2 * k], f0[o + 7 + 2 * k]];
    const du = cmul(d, [ax, -ay]), ud = cmul(u, [ax, ay]); const au = [u[0] * az + du[0], u[1] * az + du[1]], ad = [ud[0] - d[0] * az, ud[1] - d[1] * az];
    twin[o + 2 * k] = u[0] * co - (-au[1]) * si; twin[o + 2 * k + 1] = u[1] * co - au[0] * si; twin[o + 6 + 2 * k] = d[0] * co - (-ad[1]) * si; twin[o + 7 + 2 * k] = d[1] * co - ad[0] * si; }
  const bytes = diffBytes(new Uint8Array(got.buffer), new Uint8Array(twin.buffer));
  // (b) the table against the host's cosine and sine and the unit axis; the field against the closed form
  const r = Math.hypot(...n), tabErr = Math.max(Math.abs(co - Math.cos(ang)), Math.abs(si - Math.sin(ang)), Math.abs(ax - n[0] / r), Math.abs(ay - n[1] / r), Math.abs(az - n[2] / r)) / U;
  let amp = 0, worst = 0; const c = Math.cos(ang), sn = Math.sin(ang), bx = n[0] / r, by = n[1] / r, bz = n[2] / r;
  for (let o = 0; o < f0.length; o += 12) for (let k = 0; k < 3; k++) { const ur = f0[o + 2 * k], ui = f0[o + 2 * k + 1], dr = f0[o + 6 + 2 * k], di = f0[o + 7 + 2 * k]; amp = Math.max(amp, Math.hypot(ur, ui) + Math.hypot(dr, di));
    const aur = bz * ur + bx * dr + by * di, aui = bz * ui + bx * di - by * dr, adr = bx * ur - by * ui - bz * dr, adi = bx * ui + by * ur - bz * di;
    const w = [c * ur + sn * aui, c * ui - sn * aur, c * dr + sn * adi, c * di - sn * adr], g = [got[o + 2 * k], got[o + 2 * k + 1], got[o + 6 + 2 * k], got[o + 7 + 2 * k]];
    for (let i = 0; i < 4; i++) worst = Math.max(worst, Math.abs(w[i] - g[i])); }
  const closed = worst / (U * amp);
  // (c) undone by the opposite angle; four quarter turns about (1,1,1)
  e.rd_read(0, n[0], n[1], n[2], -ang); const undo = R.maxdiff(field(e, 0), f0) / (U * amp);
  for (let k = 0; k < 4; k++) e.rd_read(0, 1, 1, 1, Math.PI / 2); const four = R.maxdiff(field(e, 0), f0) / (U * amp);
  // (d) the reader's record on two branches, the read-walk explorer's independent program: 0.885684 + 0.045337 i and the three spreads
  const S = 28, mid = 14, th = Math.PI / 60; const br = (spin, eps) => { e.rd_init(S, 1, 0, 1, 0, Q, 0); field(e, 0)[12 * (mid + S * (mid + S * mid)) + 6 * spin] = 1; for (let h = 0; h < 15; h++) { e.rd_hop(1); e.rd_read(0, 1, 1, 1, eps * th); } return field(e, 0).slice(); };
  const acc = [0, 0, 0, 0]; let rec = null;
  for (const spin of [0, 1]) { const p = br(spin, 1), q = br(spin, -1); if (spin === 0) { let re = 0, im = 0; for (let k = 0; k < p.length; k += 2) { re += p[k] * q[k] + p[k + 1] * q[k + 1]; im += p[k] * q[k + 1] - p[k + 1] * q[k]; } rec = [re, im]; }
    for (const g of [p, q]) for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let w = 0; const o = 12 * (x + S * (y + S * z)); for (let k = 0; k < 12; k++) w += g[o + k] * g[o + k]; acc[0] += w / 4; acc[1] += w * ((x - mid) / 2) ** 2 / 4; acc[2] += w * ((y - mid) / 2) ** 2 / 4; acc[3] += w * ((z - mid) / 2) ** 2 / 4; } }
  const seen = Math.max(Math.abs(rec[0] - 0.885684), Math.abs(rec[1] - 0.045337), Math.abs(acc[1] - 1.280761), Math.abs(acc[2] - 2.088295), Math.abs(acc[3] - 1.253129));
  say('G-RD13', `the read: differing bytes of the field and of the table against the contract's order with the contract's cis; closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 23, 20, 30); the record ${rec[0].toFixed(6)} + ${rec[1].toFixed(6)} i and spreads ${acc.slice(1).map((v) => v.toFixed(6)).join(' ')} against the explorer's six printed decimals (bar 5e-7); the table against the host's cosine and sine, in units of u, no bar: ${tabErr.toFixed(2)}`, code === 0 && bytes === 0 && tabBytes === 0 && closed <= 23 && undo <= 20 && four <= 30 && seen < 5e-7, `${bytes} ${tabBytes} ${closed.toFixed(2)} ${undo.toFixed(2)} ${four.toFixed(2)} ${seen.toExponential(2)}`);
});

// ---------------------------------------------------------------- G-RD12: the cost against fd_beat (a quiet machine is the gate's; this prints the ratio)
gate('G-RD12', () => {
  const L = 24, f = randomState(L, 5); e.fd_init(L, 1, TH, Q, MIX); e.rd_init(L, 1, 1, 1, TH, Q, MIX); fdField(e).set(f); field(e, 0).set(f);
  const time = (fn) => { let best = Infinity; for (let r = 0; r < 5; r++) { const t = process.hrtime.bigint(); fn(); best = Math.min(best, Number(process.hrtime.bigint() - t) / 1e6); } return best; };
  const a = time(() => e.fd_beat(20)), b = time(() => e.rd_hop(300));
  e.rd_init(54, 4, 1, 1, TH, Q, MIX); field(e, 0).set(randomState(54, 6)); e.rd_sync();
  const c = time(() => e.rd_hop(15)), d = time(() => e.rd_view()), m = time(() => e.rd_marks(2048, 0, 0, 0.05));
  const P = kparams(e, 1); let g = randomState(54, 6); const t0 = process.hrtime.bigint(); for (let h = 0; h < 15; h++) g = R.hop(g, 54, h, P); const ref = Number(process.hrtime.bigint() - t0) / 1e6;
  say('G-RD12', `cost, best of 5: 20 fd_beat at side 24 ${a.toFixed(2)} ms, rd_hop(300) ${b.toFixed(2)} ms; at side 54 with four tiers: 15 hops ${c.toFixed(1)} ms, the views ${d.toFixed(1)} ms, 2,048 marks ${m.toFixed(1)} ms; the hop reference in Node, tier 0 alone, 15 hops once: ${ref.toFixed(1)} ms; ratio rd_hop(300) over fd_beat(20) (bar 1.24, a placed bar put to the research lead), reference over kernel (bar: above 1)`, b / a <= 1.24 && ref / c > 1, `${(b / a).toFixed(3)} ${(ref / c).toFixed(2)}`);
});

console.log(red === 0 ? 'ALL GREEN' : `${red} RED`);
process.exit(red === 0 ? 0 : 1);
