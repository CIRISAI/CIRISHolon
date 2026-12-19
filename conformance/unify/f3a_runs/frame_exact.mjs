#!/usr/bin/env node
// F3a (G6) exact frame enumerator: gate G6 and the computed rules AFFINE and FIBRES
// (conformance/unify/F3A_G6_STAKE.md, sections 4, 8 (G6), 9).
//
// Written from the frame's DEFINITION (DriveProgram.lean:77 and :243 to :288), not from the closed form:
//   frame t = turn0 t1 * turn1 t2 * turn2 (2 t3) * turn1 t2 * turn0 t1,
//   walkTurn a j = qrot a (pi j / 32) = cos(pi j / 32) + sin(pi j / 32) e_a   (e_0 = i, e_1 = j, e_2 = k).
// Arithmetic is exact in Z[zeta]/(zeta^32 + 1), zeta = exp(i pi / 32) (Phi_64 = x^32 + 1 is irreducible, so the
// 32 coefficients are a Z-basis and equal vectors are equal numbers). Each turn is scaled by 2:
//   2 cos(pi j / 32) = zeta^j + zeta^-j,   2 sin(pi j / 32) = zeta^(16-j) - zeta^(16+j)   (1/i = -zeta^16),
// so a frame (five factors) is stored scaled by 32. No floating point anywhere.
//
// Usage (from the repository root):
//   node conformance/unify/f3a_runs/frame_exact.mjs --gate                 G6: controls and the plant (no read)
//   node conformance/unify/f3a_runs/frame_exact.mjs --read --order natural  run 1 of AFFINE and FIBRES
//   node conformance/unify/f3a_runs/frame_exact.mjs --read --order reverse  run 3 (m reversed, string frame key)
// The read prints the histogram and the triple set and their sha256; runs 1 and 3 must print the same set lines.
import { createHash } from 'node:crypto';

const L = 32; // ring degree: zeta^32 = -1
const G = 32; // the grid

// ---- the ring Z[zeta]/(zeta^32 + 1), elements are Int32Array(32) ----
function zero() { return new Int32Array(L); }
function zpow(e, c = 1) { // c * zeta^e
  const r = zero(); e = ((e % 64) + 64) % 64;
  if (e < 32) r[e] += c; else r[e - 32] -= c;
  return r;
}
function add(a, b) { const r = zero(); for (let i = 0; i < L; i++) r[i] = a[i] + b[i]; return r; }
function sub(a, b) { const r = zero(); for (let i = 0; i < L; i++) r[i] = a[i] - b[i]; return r; }
function neg(a) { const r = zero(); for (let i = 0; i < L; i++) r[i] = -a[i]; return r; }
function mul(a, b) {
  const r = zero();
  for (let i = 0; i < L; i++) {
    const ai = a[i]; if (ai === 0) continue;
    for (let j = 0; j < L; j++) {
      const bj = b[j]; if (bj === 0) continue;
      const e = i + j;
      if (e < L) r[e] += ai * bj; else r[e - L] -= ai * bj;
    }
  }
  return r;
}
function eqR(a, b) { for (let i = 0; i < L; i++) if (a[i] !== b[i]) return false; return true; }
function constR(c) { const r = zero(); r[0] = c; return r; }

// ---- quaternions over the ring: [re, i, j, k], Hamilton's rules ----
function qmul(p, q) {
  const [a1, b1, c1, d1] = p, [a2, b2, c2, d2] = q;
  return [
    sub(sub(sub(mul(a1, a2), mul(b1, b2)), mul(c1, c2)), mul(d1, d2)),
    sub(add(add(mul(a1, b2), mul(b1, a2)), mul(c1, d2)), mul(d1, c2)),
    add(add(sub(mul(a1, c2), mul(b1, d2)), mul(c1, a2)), mul(d1, b2)),
    add(sub(add(mul(a1, d2), mul(b1, c2)), mul(c1, b2)), mul(d1, a2)),
  ];
}
function qeq(p, q) { return eqR(p[0], q[0]) && eqR(p[1], q[1]) && eqR(p[2], q[2]) && eqR(p[3], q[3]); }

// walkTurn a j, scaled by 2; sinSign = -1 negates the sine (the G6 plant only)
function turn(a, j, sinSign = 1) {
  const c2 = add(zpow(j), zpow(-j));
  const s2 = sub(zpow(16 - j), zpow(16 + j));
  const s = sinSign === 1 ? s2 : neg(s2);
  const q = [c2, zero(), zero(), zero()];
  q[a + 1] = s;
  return q;
}

// frame t, scaled by 32, from the palindrome; plant = true negates the sine of the FIRST turn1 factor only
function frame(t1, t2, t3, plant = false) {
  const A = turn(0, t1), B1 = turn(1, t2, plant ? -1 : 1), C = turn(2, 2 * t3), B2 = turn(1, t2);
  return qmul(qmul(qmul(qmul(A, B1), C), B2), A);
}

// all 32,768 frames, with the middle B C B shared over t1
function allFrames(plant) {
  const out = new Array(G * G * G);
  const As = [], Bs1 = [], Bs2 = [], Cs = [];
  for (let j = 0; j < G; j++) { As.push(turn(0, j)); Bs1.push(turn(1, j, plant ? -1 : 1)); Bs2.push(turn(1, j)); Cs.push(turn(2, 2 * j)); }
  for (let t2 = 0; t2 < G; t2++) for (let t3 = 0; t3 < G; t3++) {
    const mid = qmul(qmul(Bs1[t2], Cs[t3]), Bs2[t2]);
    for (let t1 = 0; t1 < G; t1++) out[idx(t1, t2, t3)] = qmul(qmul(As[t1], mid), As[t1]);
  }
  return out;
}
function idx(t1, t2, t3) { return ((t1 & 31) << 10) | ((t2 & 31) << 5) | (t3 & 31); }
function unidx(i) { return [i >> 10, (i >> 5) & 31, i & 31]; }

// frame keys. 'packed': one BigInt, 16 bits per coefficient (offset 2^15, bound checked).
// 'string': the coefficients as a canonical decimal string; class ids then assigned in sorted order of the strings.
function keyPacked(q) {
  let k = 0n;
  for (let c = 0; c < 4; c++) for (let i = 0; i < L; i++) {
    const v = q[c][i];
    if (v <= -32768 || v >= 32768) throw new Error('coefficient out of the packed range: ' + v);
    k = (k << 16n) | BigInt(v + 32768);
  }
  return k;
}
function keyString(q) { return q.map((r) => Array.from(r).join(',')).join(';'); }

function classIds(frames, keyKind) {
  const ids = new Int32Array(frames.length);
  if (keyKind === 'packed') {
    const m = new Map(); let next = 0;
    for (let i = 0; i < frames.length; i++) {
      const k = keyPacked(frames[i]);
      let id = m.get(k); if (id === undefined) { id = next++; m.set(k, id); }
      ids[i] = id;
    }
    return { ids, nclasses: next };
  }
  const keys = frames.map(keyString);
  const distinct = Array.from(new Set(keys)).sort();
  const pos = new Map(distinct.map((s, i) => [s, i]));
  for (let i = 0; i < frames.length; i++) ids[i] = pos.get(keys[i]);
  return { ids, nclasses: distinct.length };
}

function histogram(ids, nclasses) {
  const size = new Int32Array(nclasses);
  for (const id of ids) size[id]++;
  const h = new Map();
  for (const s of size) h.set(s, (h.get(s) || 0) + 1);
  return Array.from(h.entries()).sort((a, b) => a[0] - b[0]);
}
function histText(h) { return h.map(([s, n]) => `${n} x ${s}`).join(', '); }

const ONE32 = [constR(32), zero(), zero(), zero()];

function controls(frames) {
  const res = [];
  // norm 1 exactly: re^2 + i^2 + j^2 + k^2 = 32^2
  let normOk = 0;
  for (const q of frames) {
    const n = add(add(mul(q[0], q[0]), mul(q[1], q[1])), add(mul(q[2], q[2]), mul(q[3], q[3])));
    if (eqR(n, constR(1024))) normOk++;
  }
  res.push({ name: 'norm 1 exactly', pass: normOk === frames.length, detail: `${normOk} of ${frames.length}` });
  // frame(0,0,8) is k exactly
  const k32 = [zero(), zero(), zero(), constR(32)];
  res.push({ name: 'frame(0,0,8) = k', pass: qeq(frames[idx(0, 0, 8)], k32), detail: '' });
  // frame(0,1,0) = cos(pi/16) + sin(pi/16) j, built here independently: 32 cos(2 pi/32) = 16 (zeta^2 + zeta^-2),
  // 32 sin(2 pi/32) = 16 (zeta^14 - zeta^18)
  const e010 = [add(zpow(2, 16), zpow(-2, 16)), zero(), sub(zpow(14, 16), zpow(18, 16)), zero()];
  res.push({ name: 'frame(0,1,0) = cos(pi/16) + sin(pi/16) j', pass: qeq(frames[idx(0, 1, 0)], e010), detail: '' });
  // the exact identity fibre equals idFibre
  const fib = [];
  for (let i = 0; i < frames.length; i++) if (qeq(frames[i], ONE32)) fib.push(unidx(i).join(','));
  const want = ['0,0,0', '0,16,16', '16,0,16', '16,16,0'];
  res.push({ name: 'identity fibre = idFibre', pass: JSON.stringify(fib.sort()) === JSON.stringify(want.sort()), detail: fib.join(' ') });
  return res;
}

function gate() {
  const lines = [];
  const t0 = Date.now();
  const frames = allFrames(false);
  // the single-frame routine agrees with the shared-middle table (an internal consistency check of the instrument)
  let agree = true;
  for (const t of [[0, 0, 0], [1, 2, 3], [31, 17, 9], [16, 16, 0], [5, 8, 24]]) if (!qeq(frame(...t), frames[idx(...t)])) agree = false;
  lines.push(`instrument self-consistency (frame() against the table at 5 modes): ${agree ? 'PASS' : 'FAIL'}`);
  const cs = controls(frames);
  for (const c of cs) lines.push(`control ${c.name}: ${c.pass ? 'PASS' : 'FAIL'}${c.detail ? ' (' + c.detail + ')' : ''}`);
  // the plant: the sine of the FIRST turn1 factor negated
  const planted = allFrames(true);
  const p010 = qeq(planted[idx(0, 1, 0)], ONE32);
  lines.push(`plant: frame(0,1,0) becomes 1 exactly: ${p010 ? 'YES' : 'NO'}`);
  let cellsChanged = 0;
  for (let i = 0; i < frames.length; i++) if (!qeq(frames[i], planted[i])) cellsChanged++;
  lines.push(`plant: cells changed: ${cellsChanged} of ${frames.length}`);
  const u = classIds(frames, 'packed'), p = classIds(planted, 'packed');
  const hu = histText(histogram(u.ids, u.nclasses)), hp = histText(histogram(p.ids, p.nclasses));
  let pid = 0; for (let i = 0; i < planted.length; i++) if (qeq(planted[i], ONE32)) pid++;
  // the unplanted histogram is the FIBRES read and is NOT printed by the gate; only whether the plant changed it
  lines.push(`plant: histogram changed: ${hu !== hp ? 'YES' : 'NO'}`);
  lines.push(`plant: planted histogram: ${p.nclasses} frames; ${hp}; planted identity fibre ${pid}`);
  const ok = agree && cs.every((c) => c.pass) && p010 && hu !== hp;
  lines.push(`G6: ${ok ? 'GREEN' : 'RED'} (controls ${cs.every((c) => c.pass) ? 'pass' : 'FAIL'}; plant ${p010 && hu !== hp ? 'convicted' : 'NOT convicted'})`);
  lines.push(`wall ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return { ok, text: lines.join('\n') };
}

// ---- the read (AFFINE, FIBRES); not run by --gate ----
function read(order) {
  const t0 = Date.now();
  const keyKind = order === 'natural' ? 'packed' : 'string';
  const frames = allFrames(false);
  const cs = controls(frames);
  const { ids, nclasses } = classIds(frames, keyKind);
  const out = [];
  out.push(`order ${order}; frame key ${keyKind}`);
  for (const c of cs) out.push(`control ${c.name}: ${c.pass ? 'PASS' : 'FAIL'}`);
  const h = histogram(ids, nclasses);
  out.push(`FIBRES histogram: ${nclasses} frames; ${histText(h)}`);
  const id0 = ids[idx(0, 0, 0)];
  const idF = []; for (let i = 0; i < ids.length; i++) if (ids[i] === id0) idF.push(unidx(i));
  const triples = [];
  const ms = []; for (let m = 0; m < G * G * G; m++) ms.push(m);
  if (order === 'reverse') ms.reverse();
  for (const mi of ms) {
    const m = unidx(mi);
    for (const c of idF) {
      const cand = [0, 1, 2].map((a) => {
        const target = ids[idx(a === 0 ? m[0] : 0, a === 1 ? m[1] : 0, a === 2 ? m[2] : 0)];
        const r = [];
        for (let d = 0; d < G; d++) {
          const u = [c[0], c[1], c[2]]; u[a] += d;
          if (ids[idx(u[0], u[1], u[2])] === target) r.push(d);
        }
        return r;
      });
      for (const D1 of cand[0]) for (const D2 of cand[1]) for (const D3 of cand[2]) {
        let ok = true;
        for (let k1 = 0; k1 < G && ok; k1++) {
          const a1 = D1 * k1 + c[0], b1 = m[0] * k1;
          for (let k2 = 0; k2 < G && ok; k2++) {
            const a2 = D2 * k2 + c[1], b2 = m[1] * k2;
            for (let k3 = 0; k3 < G; k3++) {
              if (ids[idx(a1, a2, D3 * k3 + c[2])] !== ids[idx(b1, b2, m[2] * k3)]) { ok = false; break; }
            }
          }
        }
        if (ok) triples.push([m, [D1, D2, D3], c]);
      }
    }
    if (Date.now() - t0 > 3600e3) { out.push('STOPPED at one hour'); break; }
  }
  const tline = triples.map(([m, D, c]) => `${m.join(',')}|${D.join(',')}|${c.join(',')}`).sort();
  // the staked set (m, eps m, c_eps)
  const eps = [[[1, 1, 1], [0, 0, 0]], [[1, 1, 31], [0, 16, 16]], [[1, 31, 31], [16, 0, 16]], [[1, 31, 1], [16, 16, 0]]];
  const staked = new Set();
  for (let mi = 0; mi < G * G * G; mi++) {
    const m = unidx(mi);
    for (const [e, c] of eps) staked.add(`${m.join(',')}|${m.map((x, a) => (x * e[a]) % 32).join(',')}|${c.join(',')}`);
  }
  const found = new Set(tline);
  const extra = tline.filter((s) => !staked.has(s));
  const missing = Array.from(staked).filter((s) => !found.has(s)).sort();
  out.push(`AFFINE triples found: ${tline.length}; staked set: ${staked.size}; extra: ${extra.length}; missing: ${missing.length}`);
  for (const s of extra.slice(0, 50)) out.push(`  extra ${s}`);
  for (const s of missing.slice(0, 50)) out.push(`  missing ${s}`);
  out.push(`AFFINE set sha256: ${createHash('sha256').update(tline.join('\n')).digest('hex')}`);
  out.push(`FIBRES sha256: ${createHash('sha256').update(histText(h)).digest('hex')}`);
  out.push(`wall ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return out.join('\n');
}

const args = process.argv.slice(2);
if (args.includes('--gate')) {
  const g = gate();
  console.log(g.text);
  process.exit(g.ok ? 0 : 1);
} else if (args.includes('--read')) {
  const o = args[args.indexOf('--order') + 1];
  if (o !== 'natural' && o !== 'reverse') { console.error('--order natural|reverse'); process.exit(2); }
  console.log(read(o));
} else {
  console.error('usage: frame_exact.mjs --gate | --read --order natural|reverse');
  process.exit(2);
}
