// CELL-BEAT-2's driver on the read-on tier (conformance/unify/CELL_BEAT2_STAKE.md; kernel/SPEC_CELL_ON.md).
//   node cellbeat2.mjs sum <tag> <t> <axis> <g> <lfac> <lcap> <dir>   row sums of the share, one line a row, resumable
//   node cellbeat2.mjs wsum <tag> <g> <dir>                           row sums of the kept length, resumable
//   node cellbeat2.mjs gates <dir> <CELL-BEAT-1's sums>               gates G2, G3, G4, G5, G8 and plants P2, P3, P4, P5, P9
//   node cellbeat2.mjs read <H|P> <dir> [--plant p6|p7|p8] [--amend1] gates G6 and G7 for the arm, then its lines
//   (--amend1: gate G6 on amendment 1's ladder; CELL2_FORK=192 runs the fork for chains of 192; CELL2_ROWS=i0:i1 a row range of a sum)
// Tags: H the history (512 beats from a whole start, delta 3/512, h 2/512, the turn and then the read); P held by the pump
// (delta = h = 0.02, a = 0.01, the read and then the turn); HW, PW the same on the fixed band vector (the wear's own share);
// ONE the kept length one everywhere; W99 the kept length 0.99 everywhere (plant P2); HP7, PP7 the arms with axis 1's part of
// Phi doubled (plant P7). <t> is the beat's sub-step start.
import { readFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
// CELL2_FORK=192: the fork for chains of 192 sites (SPEC_CELL_ON_AMEND1.md), NT at 0x30000
const FORK = process.env.CELL2_FORK === '192';
const k = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, FORK ? 'kernel_cell_on192.wasm' : 'kernel_cell_on.wasm'))), {}).exports;
const dv = new DataView(k.mem.buffer);
const PROG = 0x100, PAR = 0x500, FV = 0x580, NT = FORK ? 0x30000 : 0x20000;
const TWO_PI = 6.283185307179586, PI = 3.141592653589793;
const KEEP_H = Math.exp(-2 / 512), KEEP_P = Math.exp(-0.02), K_B = 0.856883;

const frame = (a, b, c) => [[a, 0.5], [b, 0.5], [c, 1.0], [b, 0.5], [a, 0.5]];
const beat = (t) => { const p = [...frame(0, 1, 2), ...frame(1, 2, 0), ...frame(2, 0, 1)]; const r = t % 15; return [...p.slice(r), ...p.slice(0, r)]; };
const setProg = (p) => { p.forEach(([ax, w], i) => { dv.setInt32(PROG + 16 * i, ax, true); dv.setFloat64(PROG + 16 * i + 8, w, true); }); return p.length; };
const ARM = {
  H: { delta: 3 / 512, keep: KEEP_H, a: 0, wc: 0, pw: [1, 1, 1], beats: 512, kind: 0, order: 0, band: 0 },
  P: { delta: 0.02, keep: KEEP_P, a: 0.01, wc: 0, pw: [1, 1, 1], beats: 1, kind: 1, order: 1, band: 0 },
};
const PARS = {
  H: ARM.H, P: ARM.P, HW: { ...ARM.H, band: 1 }, PW: { ...ARM.P, band: 1 },
  ONE: { ...ARM.H, kind: 2, wc: 1 }, W99: { ...ARM.H, kind: 2, wc: 0.99 },
  HP7: { ...ARM.H, pw: [1, 2, 1] }, PP7: { ...ARM.P, pw: [1, 2, 1] },
};
function setPar(p) {
  [p.delta, p.keep, p.a, p.wc, ...p.pw].forEach((x, i) => dv.setFloat64(PAR + 8 * i, x, true));
  [p.beats, p.kind, p.order, p.band].forEach((x, i) => dv.setInt32(PAR + 56 + 4 * i, x, true));
}
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };
const fromBits = (h) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt('0x' + h)); return b.getFloat64(0); };
const e = (x, d = 3) => x.toExponential(d);
const sumFile = (dir, tag, t, axis, g, lfac, lcap) => join(dir, `sum2_${tag}_B${t}_a${axis}_g${g}_f${lfac}_c${lcap}.jsonl`);
// the columns within pi/6 of the origin: j + 1/2 < g / 12, and their mirror
const nearCount = (g) => Math.ceil(g / 12 - 0.5);

// a complete sum: the share for each boundary cell, and its part from transverse momenta both within pi/6 of the origin
function loadSum(dir, tag, t, axis, g, lfac, lcap) {
  const f = sumFile(dir, tag, t, axis, g, lfac, lcap);
  if (!existsSync(f)) return null;
  const rows = new Map();
  for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) { const r = JSON.parse(line); rows.set(r.i, r.bits.map(fromBits)); }
  if (rows.size !== g) return null;
  const nl = nearCount(g); let s = 0, near = 0;
  for (let i = 0; i < g; i++) { const [a, b, c] = rows.get(i); s += (a + b) + c; if (i < nl || i >= g - nl) near += a + c; }
  return { k: s / (g * g), near: near / (g * g) };
}
function loadW(dir, tag, g) {
  const f = join(dir, `wsum_${tag}_g${g}.jsonl`);
  if (!existsSync(f)) return null;
  const rows = new Map();
  for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) { const r = JSON.parse(line); rows.set(r.i, fromBits(r.bits)); }
  if (rows.size !== g) return null;
  let s = 0; for (let i = 0; i < g; i++) s += rows.get(i);
  return s / (g * g * g);
}

// the host's own forms, in the basis where the turn is about the third axis and the read's line is (sin 60, 0, cos 60)
const NR = [Math.sqrt(3) / 2, 0, 0.5];
const phiHost = (q, pw = [1, 1, 1]) => q.reduce((s, x, a) => s + pw[a] * (4 * (1 - Math.cos(x)) + (1 - Math.cos(2 * x))), 0);
const turnHost = (f, th) => [Math.cos(th) * f[0] - Math.sin(th) * f[1], Math.sin(th) * f[0] + Math.cos(th) * f[1], f[2]];
const readHost = (f, keep) => { const p = f[0] * NR[0] + f[1] * NR[1] + f[2] * NR[2]; return f.map((x, i) => p * NR[i] + keep * (x - p * NR[i])); };
const beatHost = (f, th, keep, order) => (order === 0 ? readHost(turnHost(f, th), keep) : turnHost(readHost(f, keep), th));
const norm = (f) => Math.hypot(f[0], f[1], f[2]);
function solve3(A, b) { // Gaussian elimination with pivoting
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < 3; r++) { const f = M[r][c] / M[c][c]; for (let j = c; j < 4; j++) M[r][j] -= f * M[c][j]; } }
  const x = [0, 0, 0]; for (let r = 2; r >= 0; r--) { let s = M[r][3]; for (let j = r + 1; j < 3; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; }
  return x;
}
function lengthHost(par, q) {
  const th = par.delta * phiHost(q, par.pw);
  if (par.kind === 0) { let f = [...NR]; for (let i = 0; i < par.beats; i++) f = beatHost(f, th, par.keep, par.order); return norm(f); }
  const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => beatHost(v, th, par.keep, par.order));
  const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - (1 - par.a) * cols[j][i]));
  return norm(solve3(A, NR.map((x) => par.a * x)));
}
const fv = () => [0, 1, 2].map((i) => dv.getFloat64(FV + 8 * i, true));
// a fixed list of momenta (splitmix64, seed 38)
function momenta(count, seed = 38n) { let st = seed; const M = (1n << 64n) - 1n; const next = () => { st = (st + 0x9E3779B97F4A7C15n) & M; let z = st; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M; z ^= z >> 31n; return Number(z >> 11n) / 9007199254740992; }; return Array.from({ length: count }, () => [next() * TWO_PI, next() * TWO_PI, next() * TWO_PI]); }

const mode = process.argv[2];

if (mode === 'sum') {
  const [tag, tS, axisS, gS, lfacS, lcapS, dir] = process.argv.slice(3);
  const [t, axis, g, lfac, lcap] = [tS, axisS, gS, lfacS, lcapS].map(Number);
  mkdirSync(dir, { recursive: true });
  const f = sumFile(dir, tag, t, axis, g, lfac, lcap);
  const have = new Set();
  if (existsSync(f)) for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) have.add(JSON.parse(line).i);
  const n = setProg(beat(t)); setPar(PARS[tag]);
  const nl = nearCount(g), t0 = Date.now();
  const [r0, r1] = (process.env.CELL2_ROWS ?? `0:${g}`).split(':').map(Number); // CELL2_ROWS=i0:i1 takes rows i0 .. i1 - 1
  for (let i = Math.max(0, r0); i < Math.min(g, r1); i++) {
    if (have.has(i)) continue;
    const ts = Date.now();
    const parts = [[0, nl], [nl, g - nl], [g - nl, g]].map(([j0, j1]) => k.on_rows(n, axis, g, lfac, lcap, i, i + 1, j0, j1));
    appendFileSync(f, JSON.stringify({ tag, t, axis, g, lfac, lcap, i, bits: parts.map(bits), secs: (Date.now() - ts) / 1000 }) + '\n');
  }
  console.log(`DONE sum ${tag} start ${t} axis ${axis} g ${g} lfac ${lfac} lcap ${lcap}: ${g - have.size} rows in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} else if (mode === 'replay') {
  // CELL_BEAT2_AMEND1.md section 4: stored rows taken again on the kernel this run loads (CELL2_FORK=192: the fork), bit for bit.
  // usage: node cellbeat2.mjs replay <dir> [--plant]   (--plant: one stored row's last bit flipped; 1 row must differ)
  const dir = process.argv[3], planted = process.argv.includes('--plant');
  let rows = 0, differ = 0, first = true;
  for (const tag of ['H', 'P']) for (const axis of [0, 1, 2]) {
    const stored = new Map();
    for (const line of readFileSync(sumFile(dir, tag, 0, axis, 64, 16, 96), 'utf8').split('\n')) if (line.trim()) { const r = JSON.parse(line); stored.set(r.i, r.bits); }
    const n = setProg(beat(0)); setPar(PARS[tag]);
    const nl = nearCount(64);
    for (let c = 0; c < 11; c++) {
      const i = (5 + 6 * c + 3 * axis) % 64;
      const got = [[0, nl], [nl, 64 - nl], [64 - nl, 64]].map(([j0, j1]) => bits(k.on_rows(n, axis, 64, 16, 96, i, i + 1, j0, j1)));
      const want = [...stored.get(i)];
      if (planted && first) { const b = BigInt('0x' + want[1]) ^ 1n; want[1] = b.toString(16).padStart(16, '0'); first = false; }
      rows++; if (got.join() !== want.join()) differ++;
    }
  }
  console.log(`replay on ${FORK ? 'the fork for chains of 192' : 'the frozen tier'}${planted ? ', one stored row with its last bit flipped' : ''}: ${rows} stored rows taken again (both arms, 3 axes, g 64, lfac 16, lcap 96), ${differ} differ`);
  process.exit((planted ? differ === 1 : differ === 0) ? 0 : 1);
} else if (mode === 'wsum') {
  const [tag, gS, dir] = process.argv.slice(3); const g = Number(gS);
  mkdirSync(dir, { recursive: true });
  const f = join(dir, `wsum_${tag}_g${g}.jsonl`);
  const have = new Set();
  if (existsSync(f)) for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) have.add(JSON.parse(line).i);
  setPar(PARS[tag]);
  for (let i = 0; i < g; i++) { if (have.has(i)) continue; appendFileSync(f, JSON.stringify({ tag, g, i, bits: bits(k.on_wsum(g, i, i + 1)) }) + '\n'); }
  console.log(`DONE wsum ${tag} g ${g}`);
} else if (mode === 'gates') {
  const [dir, dir1] = process.argv.slice(3);
  let red = 0;
  const say = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'PASS' : 'FAIL'} ${text}`); };
  const caught = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'CAUGHT' : 'NOT CAUGHT'} ${text}`); };

  // G2: the read off again, against CELL-BEAT-1's sums at the same grid; plant P2
  const old = [0, 1, 2].map((a) => { const f = join(dir1, `sum_B0_a${a}_g64_f16_c96.jsonl`); if (!existsSync(f)) return null; let s = 0, c = 0; for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) { s += fromBits(JSON.parse(line).bits); c++; } return c === 64 ? s / 4096 : null; });
  const one = [0, 1, 2].map((a) => loadSum(dir, 'ONE', 0, a, 64, 16, 96)), w99 = [0, 1, 2].map((a) => loadSum(dir, 'W99', 0, a, 64, 16, 96));
  if (old.some((v) => v === null) || one.some((v) => v === null)) say(false, 'G2: the sums with the kept length at one, or CELL-BEAT-1\'s, are not complete');
  else { const d = one.map((v, a) => Math.abs(v.k - old[a]) / old[a]); say(Math.max(...d) <= 1e-3, `G2 the read off again: ${one.map((v) => v.k.toFixed(6)).join(', ')} against CELL-BEAT-1's ${old.map((v) => v.toFixed(6)).join(', ')}; relative differences ${d.map((x) => e(x, 2)).join(', ')} (bar 1e-3)`); }
  if (w99.some((v) => v === null) || old.some((v) => v === null)) caught(false, 'P2: the sums with the kept length at 0.99 are not complete');
  else { const d = w99.map((v, a) => Math.abs(v.k - old[a]) / old[a]); caught(d.every((x) => x > 1e-3), `P2 the kept length at 0.99: relative differences ${d.map((x) => e(x, 2)).join(', ')} on the 3 axes`); }

  // G3: one link, on the dimer chain; plant P3
  const held = (w) => { const p = (1 + w) / 2; return (p > 0 && p < 1) ? -(p * Math.log(p) + (1 - p) * Math.log(1 - p)) : 0; };
  const dimer = (w, through) => { const M = 128; for (let j = 0; j < M; j++) { const q = (TWO_PI * j) / M - PI; const n = through ? [Math.cos(q), Math.sin(q), 0] : [1, 0, 0]; n.forEach((x, c) => dv.setFloat64(NT + 24 * j + 8 * c, w * x, true)); } return k.on_share(8, M); };
  let w3 = 0, w3b = 0;
  for (const w of [0, 0.25, 0.5, 0.75, 1]) { w3 = Math.max(w3, Math.abs(dimer(w, true) - (Math.log(2) - held(w)))); w3b = Math.max(w3b, Math.abs(dimer(w, false))); }
  say(w3 <= 1e-10 && w3b <= 1e-10, `G3 one link: through a link, the largest miss of log 2 - held w at w = 0, 1/4, 1/2, 3/4, 1 is ${e(w3, 2)}; between links the largest share is ${e(w3b, 2)} (bar 1e-10)`);
  const p3 = Math.abs(dimer(0.25, true) - (Math.log(2) - held(0.5)));
  caught(p3 > 1e-10, `P3 the link's weight entered as w^2 at w = 1/2: G3 misses by ${e(p3, 2)}`);

  // G4: the wear; plant P4
  const rate = (par) => { // the leading eigenvalue of 40 beats from the vectors after 40, 80 and 120 beats at Phi = 3.5
    const q = [PI / 3, 0, 0]; const f = [[0, 0, 1]];
    for (const b of [40, 80, 120]) { setPar({ ...par, beats: b }); k.on_w(...q); f.push(fv()); }
    const c = solve3([0, 1, 2].map((i) => [f[0][i], f[1][i], f[2][i]]), f[3]); // f3 = c0 f0 + c1 f1 + c2 f2
    const poly = (x) => ((x - c[2]) * x - c[1]) * x - c[0];
    let lo = -2, hi = 2; for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (poly(mid) > 0) hi = mid; else lo = mid; }
    const r = 0.5 * (lo + hi), pair = Math.sqrt(Math.abs(c[0] / r));
    return -2 * Math.log(Math.max(Math.abs(r), pair)) / 40;
  };
  setPar(ARM.H);
  const w0 = k.on_w(0, 0, 0), phi35 = k.on_phi(PI / 3, 0, 0), rH = rate(ARM.H);
  let grow = 0, checked = 0;
  for (const q of momenta(260)) { setPar(ARM.H); if (k.on_phi(...q) <= 1e-3 || checked >= 200) continue; checked++; let prev = 1; for (let b = 1; b <= 512; b++) { setPar({ ...ARM.H, beats: b }); const w = k.on_w(...q); if (w > prev) grow = Math.max(grow, (w - prev) / (prev * 2 ** -52)); prev = w; } }
  say(bits(w0) === '3ff0000000000000' && Math.abs(rH - 4.889531e-3) <= 5e-10 && grow <= 4 && checked === 200,
    `G4 the wear: the kept length at Phi = 0 is ${w0 === 1 ? '1 to the bit' : w0}; at Phi = ${phi35} the leading rate is ${e(rH, 9)} against the record's 4.889531e-3, difference ${e(Math.abs(rH - 4.889531e-3), 2)} (bar 5e-10); at ${checked} momenta over 512 beats the largest growth is ${grow} units in the last place (bar 4)`);
  const r4 = rate({ ...ARM.H, keep: Math.exp(-4 / 512) });
  caught(Math.abs(r4 - 4.889531e-3) > 5e-10, `P4 the read's keep at exp(-2 h): the rate is ${e(r4, 6)}, ${e(Math.abs(r4 - 4.889531e-3), 2)} from the record's`);

  // G5: the pump; plant P5
  const pump = (par) => { let s = 0, res = 0, c = 0; for (let m0 = 0; m0 < 16; m0++) for (let m1 = 0; m1 < 16; m1++) for (let m2 = 0; m2 < 16; m2++) { const q = [m0, m1, m2].map((m) => (TWO_PI * (m + 0.5)) / 16); setPar(par); k.on_w(...q); const f = fv(); s += f[2];
    if (c++ % 20 === 0) { // the residual of the fixed point, in the host's arithmetic and the kernel's basis: the turn about (T0, 0, 1/2), the read keeping the third part
      const th = par.delta * k.on_phi(...q), t = [NR[0], 0, 0.5], cs = Math.cos(th), sn = Math.sin(th);
      const turn = (v) => { const d = t[0] * v[0] + t[2] * v[2], x = [-t[2] * v[1], t[2] * v[0] - t[0] * v[2], t[0] * v[1]]; return v.map((y, i) => cs * y + sn * x[i] + (1 - cs) * d * t[i]); };
      const rd = (v) => [par.keep * v[0], par.keep * v[1], v[2]];
      const g = par.order === 0 ? rd(turn(f)) : turn(rd(f));
      res = Math.max(res, Math.hypot(f[0] - (1 - par.a) * g[0], f[1] - (1 - par.a) * g[1], f[2] - ((1 - par.a) * g[2] + par.a)));
    } } return { rho: s / 4096, res }; };
  const g5 = pump(ARM.P);
  say(g5.res < 1e-13 && Math.abs(g5.rho - 0.113704892949) <= 1e-12, `G5 the pump: the fixed point's largest residual at 205 momenta is ${e(g5.res, 2)} (bar 1e-13); the mean of f* . n_R over RENT-CUT-1's 4,096 modes is ${g5.rho.toFixed(13)} against 0.113704892949, difference ${e(Math.abs(g5.rho - 0.113704892949), 2)} (bar 1e-12)`);
  const p5 = pump({ ...ARM.P, a: 0.011 });
  caught(Math.abs(p5.rho - 0.113704892949) > 1e-12, `P5 the pump at a = 0.011: the mean is ${p5.rho.toFixed(12)}, ${e(Math.abs(p5.rho - 0.113704892949), 2)} from the record's`);

  // G8: the order and the length, against the host's own forms; plant P9
  const qs = []; for (const q of momenta(400, 380n)) { const ph = phiHost(q); if (ph > 0.5 && ph < 24 && q.every((x) => Math.min(Math.abs(x % (PI / 6)), PI / 6 - Math.abs(x % (PI / 6))) > 0.05) && qs.length < 8) qs.push(q); }
  for (const [nm, par] of Object.entries(ARM)) {
    let worst = 0, worst9 = Infinity;
    for (const q of qs) { setPar(par); worst = Math.max(worst, Math.abs(k.on_w(...q) - lengthHost(par, q))); setPar({ ...par, order: 1 - par.order }); worst9 = Math.min(worst9, Math.abs(k.on_w(...q) - lengthHost(par, q))); }
    say(worst <= 1e-12 && qs.length === 8, `G8 arm ${nm}: the kept length against the host's own form at ${qs.length} momenta (Phi from ${Math.min(...qs.map((q) => phiHost(q))).toFixed(2)} to ${Math.max(...qs.map((q) => phiHost(q))).toFixed(2)}): largest difference ${e(worst, 2)} (bar 1e-12)`);
    caught(worst9 > 1e-12, `P9 arm ${nm}, the order swapped in the fragment: the smallest difference from the host's form is ${e(worst9, 2)}`);
  }
  console.log(red === 0 ? 'GATES GREEN (G2, G3, G4, G5, G8; plants P2, P3, P4, P5, P9)' : `GATES RED: ${red}`);
  process.exit(red === 0 ? 0 : 1);
} else if (mode === 'read') {
  const X = process.argv[3], dir = process.argv[4];
  const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
  const zero = `A0 B0 C0 D0 E0 on arm ${X}`;
  const need = (tag, t, a, g, lfac, lcap) => { const v = loadSum(dir, tag, t, a, g, lfac, lcap); if (v === null) { console.log(`${zero}: the sum ${tag} start ${t} axis ${a} g ${g} lfac ${lfac} lcap ${lcap} is not complete; no line is read`); process.exit(2); } return v; };
  const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
  const grid = {}; for (const g of [64, 128, 256]) for (const a of [0, 1, 2]) grid[`${a}:${g}`] = need(X, 0, a, g, 16, 96);
  // --amend1 (CELL_BEAT2_AMEND1.md): CELL-BEAT-1's ladder, chains of 48, 96 and 192 sites, read on the fork
  const amend1 = process.argv.includes('--amend1');
  const [C0, C1, C2] = amend1 ? [48, 96, 192] : [24, 48, 96];
  const cap = {}; for (const c of [C0, C1, C2]) for (const a of [0, 1, 2]) cap[`${a}:${c}`] = need(X, 0, a, 64, 16, plant === 'p6' && c === C0 ? 12 : c).k;
  const fac = [0, 1, 2].map((a) => need(X, 0, a, 64, 32, C2).k);
  // G6: convergence; p is the largest last relative difference
  let worst = 0, p = 0;
  for (const a of [0, 1, 2]) {
    const [v64, v128, v256] = [64, 128, 256].map((g) => grid[`${a}:${g}`].k);
    worst = Math.max(worst, rel(v128, v64), rel(v256, v128), rel(cap[`${a}:${C1}`], cap[`${a}:${C0}`]), rel(cap[`${a}:${C2}`], cap[`${a}:${C1}`]), rel(fac[a], cap[`${a}:${C2}`]));
    p = Math.max(p, rel(v256, v128), rel(cap[`${a}:${C2}`], cap[`${a}:${C1}`]), rel(fac[a], cap[`${a}:${C2}`]));
  }
  let amax = 0; for (const a of [1, 2]) if (rel(cap[`${a}:${C2}`], cap[`${a}:${C1}`]) > rel(cap[`${amax}:${C2}`], cap[`${amax}:${C1}`])) amax = a;
  const s128 = amend1 ? rel(need(X, 0, amax, 128, 16, 192).k, grid[`${amax}:128`].k) : rel(grid[`${amax}:128`].k, need(X, 0, amax, 128, 16, 48).k);
  worst = Math.max(worst, s128); p = Math.max(p, s128);
  console.log(`G6 steps on arm ${X}: g 64 to 128: ${[0, 1, 2].map((a) => e(rel(grid[`${a}:128`].k, grid[`${a}:64`].k), 2)).join(', ')}; g 128 to 256: ${[0, 1, 2].map((a) => e(rel(grid[`${a}:256`].k, grid[`${a}:128`].k), 2)).join(', ')}; lcap ${plant === 'p6' ? 12 : C0} to ${C1}: ${[0, 1, 2].map((a) => e(rel(cap[`${a}:${C1}`], cap[`${a}:${C0}`]), 2)).join(', ')}; lcap ${C1} to ${C2}: ${[0, 1, 2].map((a) => e(rel(cap[`${a}:${C2}`], cap[`${a}:${C1}`]), 2)).join(', ')}; at g 128 on axis ${amax}: ${e(s128, 2)}; lfac 16 to 32: ${[0, 1, 2].map((a) => e(rel(fac[a], cap[`${a}:${C2}`]), 2)).join(', ')}`);
  let red = 0;
  const g6 = worst <= 1e-3; if (!g6) red++;
  console.log(`${g6 ? 'PASS' : 'FAIL'} G6 convergence on arm ${X}: largest step ${e(worst, 2)} (bar 1e-3); stated precision p = ${e(p, 2)}`);
  // G7: the screw, at g 64
  const tag7 = plant === 'p7' ? `${X}P7` : X;
  const sc = {}; for (const t of [0, 5, 10]) for (const a of [0, 1, 2]) sc[`${t}:${a}`] = t === 0 && plant !== 'p7' ? grid[`${a}:64`].k : need(tag7, t, a, 64, 16, 96).k;
  let w7 = 0; for (const a of [0, 1, 2]) { const b = (a + 1) % 3; w7 = Math.max(w7, Math.abs(sc[`0:${a}`] - sc[`5:${b}`]), Math.abs(sc[`5:${a}`] - sc[`10:${b}`]), Math.abs(sc[`10:${a}`] - sc[`0:${b}`])); }
  const g7 = w7 <= 1e-8; if (!g7) red++;
  console.log(`${g7 ? 'PASS' : 'FAIL'} G7 the screw on arm ${X}: largest difference ${e(w7, 2)} nats (bar 1e-8; three links)`);
  if (plant === 'p6' || plant === 'p7') { console.log(`plant ${plant}: ${red ? 'CAUGHT' : 'NOT CAUGHT'}`); process.exit(red ? 0 : 1); }
  const v = [0, 1, 2].map((a) => grid[`${a}:256`].k);
  console.log(`arm ${X}, the three axis values (nats for each boundary cell), g 256, lfac 16, lcap 96: ${v.map((x) => x.toFixed(6)).join('  ')}`);
  if (red) { console.log(`${zero}: a gate is red; no line is read. Trend: largest step ${e(worst, 2)}`); process.exit(1); }
  const tol = Math.max(1e-3, 2 * p);
  // P8: the orbit whose value at the beat's start is the largest, scaled, after G6 and G7
  if (plant === 'p8') v[v.indexOf(Math.max(...v))] *= 1 + 10 * tol;
  const kon = (v[0] + v[1] + v[2]) / 3, spread = Math.max(...v) - Math.min(...v);
  console.log(`line A_${X}: ${spread <= tol * kon ? 'A1 ALIKE' : 'A2 NOT ALIKE'}: spread across the axes ${e(spread)} against ${e(tol * kon)}`);
  if (plant === 'p8') { console.log(`plant p8: ${spread > tol * kon ? 'CAUGHT' : 'NOT CAUGHT'}`); process.exit(spread > tol * kon ? 0 : 1); }
  const cellOf = (kv) => 2 * Math.sqrt(kv) / 3;
  const three = (x, target) => (Math.abs(x - target) <= target * tol ? 1 : x > target ? 2 : 3);
  const names = { 1: 'ONE', 2: 'WIDER', 3: 'NARROWER' };
  const b = three(48 * kon / 36, 9 / 4), c = three(48 * kon, 9 / 4), d = three(3 * kon, 1 / 4), ee = three(kon, 9 / 4);
  console.log(`line B_${X}: B${b} ${names[b]}: k_on = ${kon.toFixed(6)} (27/16 = 1.6875), 48 k_on / 36 = ${(48 * kon / 36).toFixed(6)} against 9/4, cell ${cellOf(48 * kon / 36).toFixed(4)} Planck lengths`);
  console.log(`line C_${X}: C${c} ${names[c]}: 48 k_on = ${(48 * kon).toFixed(6)} against 9/4 (k_on against 3/64 = 0.046875), cell ${cellOf(48 * kon).toFixed(4)} Planck lengths`);
  console.log(`line D_${X}: D${d} ${names[d]}: 3 k_on = ${(3 * kon).toFixed(6)} against 1/4, fine cell ${(2 * Math.sqrt(3 * kon)).toFixed(4)} Planck lengths`);
  console.log(`line E_${X}: E${ee} ${names[ee]}: k_on = ${kon.toFixed(6)} against 9/4, cell ${cellOf(kon).toFixed(4)} Planck lengths`);
  // reported beside
  const wear = [0, 1, 2].map((a) => loadSum(dir, `${X}W`, 0, a, 256, 16, 96));
  const near = [0, 1, 2].reduce((s, a) => s + grid[`${a}:256`].near, 0) / 3, wm = loadW(dir, X, 256);
  console.log(`beside, arm ${X}: k_on over CELL-BEAT-1's k_B = ${(kon / K_B).toFixed(6)}; the part of k_on from transverse momenta within pi/6 of the origin: ${near.toFixed(6)} (${(near / kon).toFixed(4)} of it, on ${((2 * nearCount(256) / 256) ** 2).toFixed(4)} of the grid)`);
  if (wear.every((x) => x !== null)) { const kw = (wear[0].k + wear[1].k + wear[2].k) / 3; console.log(`beside, arm ${X}: the wear's own share k_wear = ${kw.toFixed(6)} (${wear.map((x) => x.k.toFixed(6)).join('  ')}); k_on - k_wear = ${(kon - kw).toFixed(6)}`); } else console.log(`beside, arm ${X}: the wear's own share is not complete`);
  console.log(wm === null ? `beside, arm ${X}: the mean kept length is not complete` : `beside, arm ${X}: the mean kept length over the grid of 256: ${wm.toFixed(6)}`);
} else {
  console.log('usage: cellbeat2.mjs sum|wsum|gates|read ...');
  process.exit(2);
}
