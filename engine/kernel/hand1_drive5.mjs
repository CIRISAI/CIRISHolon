// THE FIFTH DRIVER (SPEC_HAND1_DRIVE_AMEND7.md): the fourth driver's text with the zone's two parts taken apart
// (--part all|ext|near: ext is tasks 0 .. 511, near the small cubes and the shells; a task outside the part is not run).
// THE FOURTH DRIVER (SPEC_HAND1_DRIVE_AMEND6.md): the third driver's text with the read inside the loop (--read).
// HAND-1 (stage B) integral driver, third form: the difference from q = 0, added up as an exterior, one small cube
// for each singular centre and, when the run is nested, one shell of octaves for each node
// (engine/kernel/SPEC_HAND1_DRIVE_AMEND4.md and SPEC_HAND1_DRIVE_AMEND5.md, on SPEC_HAND1_DRIVE_AMEND3.md).
// The integrand is the stage A WebAssembly kernel's `h1_eval_args` (and `h1_eval_box64` for exterior boxes that
// touch no cube). Every constant, order and sum follows the amendments; the Rust twin is `hand1_drive3_ref`.
//
// usage:
//   node hand1_drive4.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals]
//        [--i0 | --i0 <re_bits> <im_bits>] [--wasm path] [--cost-only] [--amax <f64>] [--abig <f64>]
//        [--drop-cube <p>] [--drop-shell <m>] [--centres]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));

const PI = Math.PI; // 0x400921fb54442d18
const TWO_PI = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP = PI / 4.0; // 0x3fe921fb54442d18
const GX = new Float64Array([-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526]);
const GW = new Float64Array([0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538]);
const T3 = PI / 3.0; // 0x3ff0c152382d7365
const HP = PI / 2.0; // 0x3ff921fb54442d18
const THETA = 0.6662394324925153; // 0x3fe551d55bbb8ced
const PMT = PI - THETA; // 0x4003cd85fd5549dd
const A_FRAC = 0.49;
const N_TOP = 512;
const N_CTOP = 24;
const EXT_MAX_DEPTH = 22;
const CUBE_MAX_DEPTH = 16;
const SHELL_MAX_DEPTH = 16;
const CULL_MARGIN = 1e-9;

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
const parseF64 = (s) => {
  if (/^0x[0-9a-fA-F]{16}$/.test(s)) {
    bb[0] = BigInt(s);
    return ff[0];
  }
  const v = Number(s);
  if (!Number.isFinite(v)) throw new Error(`invalid f64 argument: ${s}`);
  return v;
};
const parseIntArg = (s, name) => {
  const v = /^0x[0-9a-fA-F]+$/i.test(s) ? parseInt(s, 16) : Number(s);
  if (!Number.isInteger(v)) throw new Error(`invalid integer ${name}: ${s}`);
  return v;
};

// Amendment 3 section 2: the nodes of `list_id`, in the binding order.
function nodes(listId) {
  const corner = (m) => [m & 4 ? PI : 0.0, m & 2 ? PI : 0.0, m & 1 ? PI : 0.0];
  const v = [];
  if (listId === 0 || listId === 1) {
    v.push([0.0, 0.0, 0.0]);
    for (let a = 0; a < 3; a++) {
      for (const n of [1.0, -1.0, 2.0, -2.0]) {
        const k = [0.0, 0.0, 0.0];
        k[a] = n * T3;
        v.push(k);
      }
    }
    for (let m = 1; m < 8; m++) v.push(corner(m));
    for (let m = 0; m < 8; m++) v.push([m & 4 ? HP : -HP, m & 2 ? HP : -HP, m & 1 ? HP : -HP]);
    for (const m of [0, 3, 5, 6]) {
      const e = [m & 4 ? 1.0 : -1.0, m & 2 ? 1.0 : -1.0, m & 1 ? 1.0 : -1.0];
      v.push([e[0] * THETA, e[1] * THETA, e[2] * THETA]);
      v.push([e[0] * PMT, e[1] * PMT, e[2] * PMT]);
    }
    if (listId === 1) {
      for (const k of v) {
        k[0] = 0.0 - k[0];
        k[1] = 0.0 - k[1];
        k[2] = 0.0 - k[2];
      }
    }
  } else if (listId === 4) {
    for (let m = 0; m < 8; m++) v.push(corner(m));
  } else {
    throw new Error(`list_id ${listId} has no discrete node set (SPEC_HAND1_DRIVE_AMEND3.md section 2)`);
  }
  return v;
}

function pd(x, y) {
  const d = x - y;
  if (d > PI) return d - TWO_PI;
  if (d < -PI) return d + TWO_PI;
  return d;
}

function psi(u) {
  if (u >= 1.0) return 0.0;
  const u2 = u * u;
  const u3 = u2 * u;
  const u4 = u2 * u2;
  const s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3);
  return 1.0 - (u4 * s);
}

function psi2(u) {
  if (u <= 0.5) return 1.0;
  if (u >= 1.0) return 0.0;
  return psi((2.0 * u) - 1.0);
}

function wrapOnce(x) {
  if (x >= PI) return x - TWO_PI;
  if (x < -PI) return x + TWO_PI;
  return x;
}

function distFlat(a, i, b, j) {
  let d = 0.0;
  for (let ax = 0; ax < 3; ax++) {
    const x = Math.abs(pd(a[3 * i + ax], b[3 * j + ax]));
    if (x > d) d = x;
  }
  return d;
}

// Amendment 3 section 2 (centres, half-widths) and amendment 4 section 2 (big cubes, nested or plain, octaves).
function geometry(nodeList, qVec, amax, abig, i0Mode) {
  const nN = nodeList.length;
  const node = new Float64Array(3 * nN);
  for (let m = 0; m < nN; m++) for (let ax = 0; ax < 3; ax++) node[3 * m + ax] = wrapOnce(nodeList[m][ax]);
  const n = i0Mode ? nN : 3 * nN;
  const c = new Float64Array(3 * n);
  if (i0Mode) {
    c.set(node);
  } else {
    let p = 0;
    for (const nd of nodeList) {
      for (const s of [0.0, 1.0, -1.0]) {
        for (let ax = 0; ax < 3; ax++) c[3 * p + ax] = wrapOnce(nd[ax] + (s * qVec[ax]));
        p++;
      }
    }
  }
  const a = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let dmin = Infinity;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const d = distFlat(c, i, c, j);
      if (d < dmin) dmin = d;
    }
    if (!(dmin >= 1e-6)) throw new Error(`centre ${i} coincides with another (dmin = ${dmin}): refused`);
    let ap = A_FRAC * dmin;
    if (ap > amax) ap = amax;
    a[i] = ap;
  }
  const big = new Float64Array(nN);
  const noct = new Int32Array(nN);
  let nested = !i0Mode;
  if (!i0Mode) {
    for (let m = 0; m < nN; m++) {
      let dmin = Infinity;
      for (let mm = 0; mm < nN; mm++) {
        if (mm === m) continue;
        const d = distFlat(node, m, node, mm);
        if (d < dmin) dmin = d;
      }
      let am = abig;
      if (A_FRAC * dmin < am) am = A_FRAC * dmin;
      big[m] = am;
      for (let p = 3 * m; p < 3 * m + 3; p++) {
        if (!(distFlat(c, p, node, m) + a[p] <= am / 2.0)) nested = false;
      }
    }
    if (nested) {
      for (let m = 0; m < nN; m++) {
        for (let p = 0; p < n; p++) {
          if (Math.floor(p / 3) !== m && !(distFlat(c, p, node, m) >= big[m] + a[p])) {
            throw new Error(`centre ${p} reaches into the big cube of node ${m}: refused`);
          }
        }
        let nOct = 1;
        let r = big[m] / 2.0;
        while (r > a[3 * m] / 4.0) {
          r = r / 2.0;
          nOct += 1;
        }
        noct[m] = nOct + 1;
      }
    }
  }
  return { c, a, n, node, big, noct, nN, nested };
}

if (!isMainThread) {
  const {
    wasmBytes, listId, field, plants, q0, q1, q2, i0Mode, single, extBoxTol, cubeBoxTol, shellBoxTol, maxEvalsStr,
    nextBuf, evalBuf, flagBuf, cenC, cenA, nC, nodeC, big, noct, nN, nested, shellOff, nTasks,
    read, rdDelta, rdEps, rdWeight, rplants, zonePart,
  } = workerData;
  const maxEvals = BigInt(maxEvalsStr);
  const hasCap = maxEvals > 0n;
  const nextArr = new Int32Array(nextBuf);
  const evalArr = new BigInt64Array(evalBuf);
  const flagArr = new Int32Array(flagBuf);
  const m0 = 0.0 - q0, m1q = 0.0 - q1, m2q = 0.0 - q2;
  const cubeBase = N_TOP;
  const shellBase = N_TOP + N_CTOP * nC;

  const mod = new WebAssembly.Module(wasmBytes);
  const inst = new WebAssembly.Instance(mod, {});
  const X = inst.exports;
  X.h1_init();
  const outPtr = X.h1_out_ptr();
  const dv = new DataView(X.memory.buffer);
  const evalArgs = X.h1_eval_args;
  const evalBox64 = X.h1_eval_box64;
  if (!evalBox64) throw new Error('the kernel has no h1_eval_box64');
  const evalRead = X.h1_read_eval_args;
  if (read && !evalRead) throw new Error('the kernel has no h1_read_eval_args');

  const CAP = 256;
  const stC0 = new Float64Array(CAP), stC1 = new Float64Array(CAP), stC2 = new Float64Array(CAP);
  const stH0 = new Float64Array(CAP), stH1 = new Float64Array(CAP), stH2 = new Float64Array(CAP);
  const stV0 = new Float64Array(CAP), stV1 = new Float64Array(CAP);
  const stD = new Int32Array(CAP);
  const kc0 = new Float64Array(8), kc1 = new Float64Array(8), kc2 = new Float64Array(8);
  const kv0 = new Float64Array(8), kv1 = new Float64Array(8);

  let ruleR0 = 0.0;
  let ruleR1 = 0.0;
  let fV0 = 0.0;
  let fV1 = 0.0;
  let kcalls = 0;

  function evalPoint(qa, qb, qc, k0, k1, k2) {
    const rc = read
      ? evalRead(listId, field, plants, qa, qb, qc, k0, k1, k2, rdDelta, rdEps, rdWeight, rplants)
      : evalArgs(listId, field, plants, qa, qb, qc, k0, k1, k2);
    if (rc !== 1) throw new Error(`the kernel's point returned ${rc} at k=(${k0},${k1},${k2})`);
    const v0 = dv.getFloat64(outPtr, true);
    const v1 = dv.getFloat64(outPtr + 8, true);
    if (!Number.isFinite(v0) || !Number.isFinite(v1)) {
      throw new Error(`non-finite integrand output (${v0},${v1}) at k=(${k0},${k1},${k2})`);
    }
    kcalls += 1;
    fV0 = v0;
    fV1 = v1;
  }

  // Amendment 4 section 1: D(k) = (f(k; q) + f(k; -q)) / 2 - f(k; 0); f(k; 0) in mode --i0; f(k; q) for the
  // scalar field (amendment 5). The result is left in fV0, fV1.
  function dAt(k0, k1, k2) {
    if (i0Mode) {
      evalPoint(0.0, 0.0, 0.0, k0, k1, k2);
      return;
    }
    if (single) {
      evalPoint(q0, q1, q2, k0, k1, k2);
      return;
    }
    evalPoint(q0, q1, q2, k0, k1, k2);
    const p0 = fV0, p1 = fV1;
    evalPoint(m0, m1q, m2q, k0, k1, k2);
    const n0 = fV0, n1 = fV1;
    evalPoint(0.0, 0.0, 0.0, k0, k1, k2);
    fV0 = (0.5 * (p0 + n0)) - fV0;
    fV1 = (0.5 * (p1 + n1)) - fV1;
  }

  // The plain 64-point rule at one q (SPEC_HAND1_DRIVE.md section 4.1), left in ruleR0, ruleR1.
  function box64(qa, qb, qc, c0, c1, c2, h0, h1, h2) {
    if (read) {
      // amendment 6: the plain rule on the driver's side, in h1_eval_box64's own order
      let r0 = 0.0;
      let r1 = 0.0;
      for (let i = 0; i < 4; i++) {
        const gwi = GW[i];
        const k0 = c0 + h0 * GX[i];
        for (let j = 0; j < 4; j++) {
          const gwij = gwi * GW[j];
          const k1 = c1 + h1 * GX[j];
          for (let k = 0; k < 4; k++) {
            const w = (((gwij * GW[k]) * h0) * h1) * h2;
            const k2 = c2 + h2 * GX[k];
            evalPoint(qa, qb, qc, k0, k1, k2);
            r0 = r0 + w * fV0;
            r1 = r1 + w * fV1;
          }
        }
      }
      ruleR0 = r0;
      ruleR1 = r1;
      return;
    }
    const rc = evalBox64(listId, field, plants, qa, qb, qc, c0, c1, c2, h0, h1, h2);
    if (rc !== 1) throw new Error(`h1_eval_box64 refused (rc=${rc}) at c=(${c0},${c1},${c2})`);
    const r0 = dv.getFloat64(outPtr, true);
    const r1 = dv.getFloat64(outPtr + 8, true);
    if (!Number.isFinite(r0) || !Number.isFinite(r1)) {
      throw new Error(`non-finite box64 output (${r0},${r1}) at c=(${c0},${c1},${c2})`);
    }
    kcalls += 64;
    ruleR0 = r0;
    ruleR1 = r1;
  }

  const cand = new Int32Array(nC);
  let nCand = 0;
  const candBig = new Int32Array(nN);
  let nCandBig = 0;
  const own = new Int32Array(3);

  // W(k) of the first small cube among `list[0 .. cnt)` that holds k, else 0.0.
  function wSmall(list, cnt, k0, k1, k2) {
    for (let i = 0; i < cnt; i++) {
      const p = list[i];
      const ap = cenA[p];
      const d0 = Math.abs(pd(k0, cenC[3 * p]));
      if (!(d0 < ap)) continue;
      const d1 = Math.abs(pd(k1, cenC[3 * p + 1]));
      if (!(d1 < ap)) continue;
      const d2 = Math.abs(pd(k2, cenC[3 * p + 2]));
      if (!(d2 < ap)) continue;
      return (psi(d0 / ap) * psi(d1 / ap)) * psi(d2 / ap);
    }
    return 0.0;
  }

  // B(k) of the first big cube among the candidates that holds k, else 0.0.
  function bBig(k0, k1, k2) {
    for (let i = 0; i < nCandBig; i++) {
      const m = candBig[i];
      const am = big[m];
      const d0 = Math.abs(pd(k0, nodeC[3 * m]));
      if (!(d0 < am)) continue;
      const d1 = Math.abs(pd(k1, nodeC[3 * m + 1]));
      if (!(d1 < am)) continue;
      const d2 = Math.abs(pd(k2, nodeC[3 * m + 2]));
      if (!(d2 < am)) continue;
      return (psi2(d0 / am) * psi2(d1 / am)) * psi2(d2 / am);
    }
    return 0.0;
  }

  // The exterior's rule (amendment 4 section 3).
  function ruleExt(c0, c1, c2, h0, h1, h2) {
    nCand = 0;
    for (let p = 0; p < nC; p++) {
      const ap = cenA[p];
      if (Math.abs(pd(c0, cenC[3 * p])) <= h0 + ap + CULL_MARGIN
        && Math.abs(pd(c1, cenC[3 * p + 1])) <= h1 + ap + CULL_MARGIN
        && Math.abs(pd(c2, cenC[3 * p + 2])) <= h2 + ap + CULL_MARGIN) {
        cand[nCand++] = p;
      }
    }
    nCandBig = 0;
    if (nested) {
      for (let m = 0; m < nN; m++) {
        const am = big[m];
        if (Math.abs(pd(c0, nodeC[3 * m])) <= h0 + am + CULL_MARGIN
          && Math.abs(pd(c1, nodeC[3 * m + 1])) <= h1 + am + CULL_MARGIN
          && Math.abs(pd(c2, nodeC[3 * m + 2])) <= h2 + am + CULL_MARGIN) {
          candBig[nCandBig++] = m;
        }
      }
    }
    if (nCand === 0 && nCandBig === 0) {
      // The box touches no cube: R = (R(q) + R(-q)) / 2 - R(0); R(0) alone in mode --i0; R(q) alone for the
      // scalar field.
      if (single && !i0Mode) {
        box64(q0, q1, q2, c0, c1, c2, h0, h1, h2);
        return;
      }
      box64(0.0, 0.0, 0.0, c0, c1, c2, h0, h1, h2);
      if (i0Mode) return;
      const z0 = ruleR0, z1 = ruleR1;
      box64(q0, q1, q2, c0, c1, c2, h0, h1, h2);
      const p0 = ruleR0, p1 = ruleR1;
      box64(m0, m1q, m2q, c0, c1, c2, h0, h1, h2);
      ruleR0 = (0.5 * (p0 + ruleR0)) - z0;
      ruleR1 = (0.5 * (p1 + ruleR1)) - z1;
      return;
    }
    let r0 = 0.0;
    let r1 = 0.0;
    for (let i = 0; i < 4; i++) {
      const gwi = GW[i];
      const k0 = c0 + h0 * GX[i];
      for (let j = 0; j < 4; j++) {
        const gwij = gwi * GW[j];
        const k1 = c1 + h1 * GX[j];
        for (let k = 0; k < 4; k++) {
          const w = ((((gwij * GW[k]) * h0) * h1) * h2);
          const k2 = c2 + h2 * GX[k];
          const gb = 1.0 - bBig(k0, k1, k2);
          if (gb === 0.0) continue;
          const g = gb * (1.0 - wSmall(cand, nCand, k0, k1, k2));
          dAt(k0, k1, k2);
          r0 = r0 + (w * (g * fV0));
          r1 = r1 + (w * (g * fV1));
        }
      }
    }
    ruleR0 = r0;
    ruleR1 = r1;
  }

  // One small cube's rule in the pyramid coordinates (t, al, be) (amendment 3 section 5, with D).
  let cuP = 0, cuM = 0, cuSg = 1.0;
  const kk = new Float64Array(3);

  function ruleCube(c0, c1, c2, h0, h1, h2) {
    const p = cuP;
    const m = cuM;
    const m1 = (m + 1) % 3;
    const m2 = (m + 2) % 3;
    const ap = cenA[p];
    const cpm = cenC[3 * p + m], cpm1 = cenC[3 * p + m1], cpm2 = cenC[3 * p + m2];
    const a3 = (ap * ap) * ap;
    let r0 = 0.0;
    let r1 = 0.0;
    for (let i = 0; i < 4; i++) {
      const gwi = GW[i];
      const t = c0 + h0 * GX[i];
      const at = ap * t;
      const pt = psi(t);
      const jac = a3 * (t * t);
      for (let j = 0; j < 4; j++) {
        const gwij = gwi * GW[j];
        const al = c1 + h1 * GX[j];
        const pa = psi(t * Math.abs(al));
        for (let k = 0; k < 4; k++) {
          const w = ((((gwij * GW[k]) * h0) * h1) * h2);
          const be = c2 + h2 * GX[k];
          kk[m] = cpm + (at * cuSg);
          kk[m1] = cpm1 + (at * al);
          kk[m2] = cpm2 + (at * be);
          const ww = (pt * pa) * psi(t * Math.abs(be));
          const jw = jac * ww;
          dAt(kk[0], kk[1], kk[2]);
          r0 = r0 + (w * (jw * fV0));
          r1 = r1 + (w * (jw * fV1));
        }
      }
    }
    ruleR0 = r0;
    ruleR1 = r1;
  }

  // One shell's rule in the pyramid coordinates about node shNd (amendment 4 section 3).
  let shNd = 0;

  function ruleShell(c0, c1, c2, h0, h1, h2) {
    const nd = shNd;
    const m = cuM;
    const m1 = (m + 1) % 3;
    const m2 = (m + 2) % 3;
    const am = big[nd];
    const cnm = nodeC[3 * nd + m], cnm1 = nodeC[3 * nd + m1], cnm2 = nodeC[3 * nd + m2];
    const a3 = (am * am) * am;
    own[0] = 3 * nd; own[1] = 3 * nd + 1; own[2] = 3 * nd + 2;
    let r0 = 0.0;
    let r1 = 0.0;
    for (let i = 0; i < 4; i++) {
      const gwi = GW[i];
      const t = c0 + h0 * GX[i];
      const at = am * t;
      const pt = psi2(t);
      const jac = a3 * (t * t);
      for (let j = 0; j < 4; j++) {
        const gwij = gwi * GW[j];
        const al = c1 + h1 * GX[j];
        const pa = psi2(t * Math.abs(al));
        for (let k = 0; k < 4; k++) {
          const w = ((((gwij * GW[k]) * h0) * h1) * h2);
          const be = c2 + h2 * GX[k];
          kk[m] = cnm + (at * cuSg);
          kk[m1] = cnm1 + (at * al);
          kk[m2] = cnm2 + (at * be);
          const b = (pt * pa) * psi2(t * Math.abs(be));
          const ww = (jac * b) * (1.0 - wSmall(own, 3, kk[0], kk[1], kk[2]));
          if (ww === 0.0) continue;
          dAt(kk[0], kk[1], kk[2]);
          r0 = r0 + (w * (ww * fV0));
          r1 = r1 + (w * (ww * fV1));
        }
      }
    }
    ruleR0 = r0;
    ruleR1 = r1;
  }

  function claimEvals(delta) {
    if (!hasCap) return true;
    if (Atomics.load(flagArr, 0) !== 0) return false;
    const prev = Atomics.add(evalArr, 0, delta);
    if (prev + delta > maxEvals) {
      Atomics.store(flagArr, 0, 1);
      return false;
    }
    return true;
  }

  // The adaptive stack of SPEC_HAND1_DRIVE.md section 4.2 over one top box, with a caller's rule.
  function adapt(task, rule, c00, c01, c02, h00, h01, h02, startDepth, minDepth, maxDepth, boxTol) {
    const vol0 = (h00 * h01) * h02;
    let acc0 = 0.0;
    let acc1 = 0.0;
    let boxes = 0n;
    let evals = 0n;
    let capped = 0n;
    let hitCap = false;

    if (!claimEvals(64n)) {
      return { task, acc0, acc1, evals, boxes, capped, hitCap: true };
    }
    rule(c00, c01, c02, h00, h01, h02);
    boxes += 1n;
    evals += 64n;

    let sp = 0;
    stC0[sp] = c00; stC1[sp] = c01; stC2[sp] = c02;
    stH0[sp] = h00; stH1[sp] = h01; stH2[sp] = h02;
    stV0[sp] = ruleR0; stV1[sp] = ruleR1;
    stD[sp] = startDepth;
    sp++;

    while (sp > 0) {
      if (!claimEvals(512n)) {
        hitCap = true;
        break;
      }
      sp--;
      const c0 = stC0[sp], c1 = stC1[sp], c2 = stC2[sp];
      const h0 = stH0[sp], h1 = stH1[sp], h2 = stH2[sp];
      const val0 = stV0[sp], val1 = stV1[sp];
      const d = stD[sp];

      const hc0 = h0 / 2.0;
      const hc1 = h1 / 2.0;
      const hc2 = h2 / 2.0;

      let sum0 = 0.0;
      let sum1 = 0.0;
      let kid = 0;
      for (let sxi = 0; sxi < 2; sxi++) {
        const sx = sxi === 0 ? -1.0 : 1.0;
        const cc0 = c0 + sx * hc0;
        for (let syi = 0; syi < 2; syi++) {
          const sy = syi === 0 ? -1.0 : 1.0;
          const cc1 = c1 + sy * hc1;
          for (let szi = 0; szi < 2; szi++) {
            const sz = szi === 0 ? -1.0 : 1.0;
            const cc2 = c2 + sz * hc2;
            rule(cc0, cc1, cc2, hc0, hc1, hc2);
            sum0 = sum0 + ruleR0;
            sum1 = sum1 + ruleR1;
            kc0[kid] = cc0;
            kc1[kid] = cc1;
            kc2[kid] = cc2;
            kv0[kid] = ruleR0;
            kv1[kid] = ruleR1;
            kid++;
          }
        }
      }
      boxes += 8n;
      evals += 512n;

      const e0 = Math.abs(sum0 - val0);
      const e1 = Math.abs(sum1 - val1);
      const err = e0 >= e1 ? e0 : e1;
      const share = ((h0 * h1) * h2) / vol0;
      const limit = boxTol * share;

      if ((err <= limit && d + 1 >= minDepth) || d + 1 >= maxDepth) {
        if (err > limit) capped += 1n;
        acc0 = acc0 + sum0;
        acc1 = acc1 + sum1;
      } else {
        const nd = d + 1;
        for (let k = 0; k < 8; k++) {
          stC0[sp] = kc0[k]; stC1[sp] = kc1[k]; stC2[sp] = kc2[k];
          stH0[sp] = hc0;    stH1[sp] = hc1;    stH2[sp] = hc2;
          stV0[sp] = kv0[k]; stV1[sp] = kv1[k];
          stD[sp] = nd;
          sp++;
        }
      }
    }
    return { task, acc0, acc1, evals, boxes, capped, hitCap };
  }

  const results = [];
  for (;;) {
    if (hasCap && Atomics.load(flagArr, 0) !== 0) break;
    const task = Atomics.add(nextArr, 0, 1);
    if (task >= nTasks) break;
    if ((zonePart === 'ext' && task >= cubeBase) || (zonePart === 'near' && task < cubeBase)) {
      results.push({ task, acc0: 0.0, acc1: 0.0, evals: 0n, boxes: 0n, capped: 0n, hitCap: false, kcalls: 0n });
      continue;
    }
    const kBefore = kcalls;
    let r;
    if (task < cubeBase) {
      const ix = task >> 6;
      const iy = (task >> 3) & 7;
      const iz = task & 7;
      const lo0 = (ix - 4) * STEP, hi0 = (ix - 3) * STEP;
      const lo1 = (iy - 4) * STEP, hi1 = (iy - 3) * STEP;
      const lo2 = (iz - 4) * STEP, hi2 = (iz - 3) * STEP;
      r = adapt(
        task, ruleExt,
        (lo0 + hi0) / 2.0, (lo1 + hi1) / 2.0, (lo2 + hi2) / 2.0,
        (hi0 - lo0) / 2.0, (hi1 - lo1) / 2.0, (hi2 - lo2) / 2.0,
        3, 3, EXT_MAX_DEPTH, extBoxTol,
      );
    } else if (task < shellBase) {
      const t = task - cubeBase;
      const p = Math.floor(t / N_CTOP);
      const b = t % N_CTOP;
      const y = b >> 2;
      const ia = (b >> 1) & 1;
      const ib = b & 1;
      cuP = p;
      cuM = y >> 1;
      cuSg = (y & 1) === 0 ? 1.0 : -1.0;
      r = adapt(
        task, ruleCube,
        0.5, ia ? 0.5 : -0.5, ib ? 0.5 : -0.5,
        0.5, 0.5, 0.5,
        0, 2, CUBE_MAX_DEPTH, cubeBoxTol,
      );
    } else {
      const t = task - shellBase;
      let nd = 0;
      while (shellOff[nd + 1] <= t) nd++;
      const sIdx = t - shellOff[nd];
      const nb = noct[nd];
      const nOct = sIdx % nb;
      const b = Math.floor(sIdx / nb);
      const y = b >> 2;
      const ia = (b >> 1) & 1;
      const ib = b & 1;
      shNd = nd;
      cuM = y >> 1;
      cuSg = (y & 1) === 0 ? 1.0 : -1.0;
      // radial box n: [2^-(n+1), 2^-n] for n < N, [0, 2^-N] for n = N (N = nb - 1)
      let p2 = 1.0;
      const halvings = nOct < nb - 1 ? nOct : nb - 1;
      for (let i = 0; i < halvings; i++) p2 = p2 / 2.0;
      const ct = nOct < nb - 1 ? 0.75 * p2 : 0.5 * p2;
      const ht = nOct < nb - 1 ? 0.25 * p2 : 0.5 * p2;
      r = adapt(
        task, ruleShell,
        ct, ia ? 0.5 : -0.5, ib ? 0.5 : -0.5,
        ht, 0.5, 0.5,
        0, 1, SHELL_MAX_DEPTH, shellBoxTol[nd],
      );
    }
    r.kcalls = BigInt(kcalls - kBefore);
    results.push(r);
    if (r.hitCap) break;
  }

  parentPort.postMessage(results);
} else {
  const rawArgs = process.argv.slice(2);
  let wasmPath = '';
  let read = false;
  let rdDelta = 0.0, rdEps = 1.0, rdWeight = 0, rplants = 0;
  let rdDeltaStr = '', rdEpsStr = '';
  let costOnly = false;
  let centresOnly = false;
  let i0Mode = false;
  let i0Re = 0.0, i0Im = 0.0;
  let amax = 0.25;
  let amaxStr = '0.25';
  let abig = 0.3;
  let abigStr = '0.3';
  let dropCube = -1;
  let dropShell = -1;
  let zonePart = 'all';
  const isBits = (s) => typeof s === 'string' && /^0[xX][0-9a-fA-F]{16}$/.test(s);
  const pos = [];
  for (let i = 0; i < rawArgs.length; i++) {
    if (rawArgs[i] === '--wasm') {
      wasmPath = rawArgs[++i];
    } else if (rawArgs[i] === '--read') {
      read = true;
      rdDeltaStr = rawArgs[++i];
      rdDelta = parseF64(rdDeltaStr);
      rdEpsStr = rawArgs[++i];
      if (!isBits(rdEpsStr)) { console.error('--read: eps must be 16 hexadecimal digits'); process.exit(2); }
      rdEps = parseF64(rdEpsStr);
      rdWeight = parseIntArg(rawArgs[++i], 'weight');
    } else if (rawArgs[i] === '--rplants') {
      rplants = parseIntArg(rawArgs[++i], 'rplants');
    } else if (rawArgs[i] === '--cost-only') {
      costOnly = true;
    } else if (rawArgs[i] === '--centres') {
      centresOnly = true;
    } else if (rawArgs[i] === '--i0') {
      if (i + 2 < rawArgs.length && isBits(rawArgs[i + 1]) && isBits(rawArgs[i + 2])) {
        i0Re = parseF64(rawArgs[i + 1]);
        i0Im = parseF64(rawArgs[i + 2]);
        i += 2;
      } else {
        i0Mode = true;
      }
    } else if (rawArgs[i] === '--amax') {
      amaxStr = rawArgs[++i];
      amax = parseF64(amaxStr);
    } else if (rawArgs[i] === '--abig') {
      abigStr = rawArgs[++i];
      abig = parseF64(abigStr);
    } else if (rawArgs[i] === '--drop-cube') {
      dropCube = parseIntArg(rawArgs[++i], 'drop-cube');
    } else if (rawArgs[i] === '--drop-shell') {
      dropShell = parseIntArg(rawArgs[++i], 'drop-shell');
    } else if (rawArgs[i] === '--part') {
      zonePart = rawArgs[++i];
      if (zonePart !== 'all' && zonePart !== 'ext' && zonePart !== 'near') throw new Error(`--part ${zonePart}: all, ext or near`);
    } else if (rawArgs[i].startsWith('--')) {
      console.error(`unknown option: ${rawArgs[i]}`);
      process.exit(2);
    } else {
      pos.push(rawArgs[i]);
    }
  }
  if (pos.length < 7 || pos.length > 8) {
    console.error(
      'usage: node hand1_drive4.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] ' +
      '[--read <delta> <eps_bits> <weight>] [--rplants <n>] ' +
      '[--i0 | --i0 <re_bits> <im_bits>] [--wasm path] [--cost-only] [--amax <f64>] [--abig <f64>] ' +
      '[--drop-cube <p>] [--drop-shell <m>] [--centres]'
    );
    process.exit(2);
  }

  const listId = parseIntArg(pos[0], 'list_id');
  const field = parseIntArg(pos[1], 'field');
  const axisQ = parseIntArg(pos[2], 'axis_q');
  const q = parseF64(pos[3]);
  const tol = parseF64(pos[4]);
  const plants = parseIntArg(pos[5], 'plants');
  const threads = parseIntArg(pos[6], 'threads');
  const maxEvals = pos.length === 8 ? BigInt(pos[7].replace(/_/g, '')) : 0n;

  if (!(listId === 0 || listId === 1 || listId === 4)) throw new Error(`list_id must be 0, 1 or 4: ${listId}`);
  if (field < 0 || field > 3) throw new Error(`field out of range 0..3: ${field}`);
  if (axisQ < 0 || axisQ > 2) throw new Error(`axis_q out of range 0..2: ${axisQ}`);
  if (!(tol > 0.0)) throw new Error(`tol must be > 0: ${tol}`);
  if ((plants & ~0x0f) !== 0) throw new Error(`invalid plant bits: ${plants}`);
  if (threads < 1) throw new Error(`threads must be >= 1: ${threads}`);
  if (maxEvals < 0n) throw new Error(`max_evals must be >= 0: ${maxEvals}`);
  if (!(amax > 0.0) || !(abig > 0.0)) throw new Error('amax and abig must be > 0');

  const qVec = [0.0, 0.0, 0.0];
  qVec[axisQ] = q;
  const geo = geometry(nodes(listId), qVec, amax, abig, i0Mode);
  const nC = geo.n;
  const nN = geo.nN;
  let maxOct = 0;
  for (let m = 0; m < nN; m++) if (geo.noct[m] > maxOct) maxOct = geo.noct[m];
  const b01 = (x) => (x ? 1 : 0);

  if (centresOnly) {
    const lines = [
      `centres list=${listId} axis=${axisQ} q=${hex(q)} amax=${hex(amax)} abig=${hex(abig)} i0_mode=${b01(i0Mode)} ` +
      `n=${nC} nodes=${nN} nested=${b01(geo.nested)}`,
    ];
    for (let p = 0; p < nC; p++) {
      lines.push(
        `centre p=${p} c0=${hex(geo.c[3 * p])} c1=${hex(geo.c[3 * p + 1])} c2=${hex(geo.c[3 * p + 2])} a=${hex(geo.a[p])}`
      );
    }
    for (let m = 0; m < nN; m++) {
      lines.push(
        `node m=${m} c0=${hex(geo.node[3 * m])} c1=${hex(geo.node[3 * m + 1])} c2=${hex(geo.node[3 * m + 2])} ` +
        `big=${hex(geo.big[m])} boxes=${geo.noct[m]}`
      );
    }
    console.log(lines.join('\n'));
    process.exit(0);
  }
  if (dropCube >= nC) throw new Error(`--drop-cube ${dropCube} out of range 0..${nC}`);
  if (dropShell >= 0 && !(geo.nested && dropShell < nN)) {
    throw new Error(`--drop-shell ${dropShell}: the run is plain or the node is out of range`);
  }
  if (zonePart !== 'all' && (!geo.nested || i0Mode)) throw new Error(`--part ${zonePart}: the run is plain or in --i0 mode: refused`);

  const share = geo.nested ? 0.25 : 0.5;
  const extBoxTol = ((tol * share) * TWO_PI_3) / 512.0;
  const cubeBoxTol = ((tol * share) * TWO_PI_3) / (nC * 24.0);
  const shellBoxTol = new Float64Array(nN);
  const shellOff = new Int32Array(nN + 1);
  for (let m = 0; m < nN; m++) {
    shellBoxTol[m] = ((tol * 0.5) * TWO_PI_3) / (nN * (24 * geo.noct[m]));
    shellOff[m + 1] = shellOff[m] + (geo.nested ? 24 * geo.noct[m] : 0);
  }
  const cubeBase = N_TOP;
  const shellBase = N_TOP + N_CTOP * nC;
  const nTasks = shellBase + shellOff[nN];

  if (wasmPath === '') wasmPath = join(here, read ? 'kernel_read.wasm' : 'kernel.wasm');
  const wasmBytes = readFileSync(wasmPath);
  const nextBuf = new SharedArrayBuffer(4);
  const evalBuf = new SharedArrayBuffer(8);
  const flagBuf = new SharedArrayBuffer(4);

  const t0 = process.hrtime.bigint();
  const nWorkers = Math.min(threads, nTasks);
  const workerPromises = [];
  for (let w = 0; w < nWorkers; w++) {
    workerPromises.push(new Promise((resolve, reject) => {
      const worker = new Worker(fileURLToPath(import.meta.url), {
        workerData: {
          wasmBytes, listId, field, plants,
          q0: qVec[0], q1: qVec[1], q2: qVec[2],
          i0Mode, single: field === 0,
          extBoxTol, cubeBoxTol, shellBoxTol,
          maxEvalsStr: maxEvals.toString(),
          nextBuf, evalBuf, flagBuf,
          cenC: geo.c, cenA: geo.a, nC, nodeC: geo.node, big: geo.big, noct: geo.noct, nN, nested: geo.nested,
          shellOff, nTasks,
          read, rdDelta, rdEps, rdWeight, rplants, zonePart,
        },
      });
      worker.once('message', resolve);
      worker.once('error', reject);
      worker.once('exit', (code) => {
        if (code !== 0) reject(new Error(`worker exited with code ${code}`));
      });
    }));
  }

  const allParts = (await Promise.all(workerPromises)).flat();
  const secs = Number(process.hrtime.bigint() - t0) / 1e9;
  const hitCap = new Int32Array(flagBuf)[0] !== 0 || allParts.some((r) => r.hitCap);
  const dropStr = dropCube >= 0 ? `cube${dropCube}` : (dropShell >= 0 ? `shell${dropShell}` : 'none');

  // [evals, boxes, capped] for the exterior, the small cubes and the shells; and the kernel calls
  const part = [[0n, 0n, 0n], [0n, 0n, 0n], [0n, 0n, 0n]];
  let kcalls = 0n;
  const tally = (r) => {
    const t = part[r.task < cubeBase ? 0 : (r.task < shellBase ? 1 : 2)];
    t[0] += r.evals;
    t[1] += r.boxes;
    t[2] += r.capped;
    kcalls += r.kcalls;
  };
  const head =
    `list=${listId} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads}`;
  const counts = () =>
    `evals=${part[0][0] + part[1][0] + part[2][0]} kcalls=${kcalls} ` +
    `boxes=${part[0][1] + part[1][1] + part[2][1]} capped=${part[0][2] + part[1][2] + part[2][2]} ` +
    `ext_evals=${part[0][0]} ext_boxes=${part[0][1]} ext_capped=${part[0][2]} ` +
    `cube_evals=${part[1][0]} cube_boxes=${part[1][1]} cube_capped=${part[1][2]} ` +
    `shell_evals=${part[2][0]} shell_boxes=${part[2][1]} shell_capped=${part[2][2]} ` +
    `centres=${nC} nested=${b01(geo.nested)} i0_mode=${b01(i0Mode)} amax=${amaxStr} abig=${abigStr} ` +
    `octaves=${maxOct} drop=${dropStr}` +
    (read ? ` read=1 delta=${rdDeltaStr} eps_bits=${rdEpsStr.toLowerCase()} weight=${rdWeight} rplants=${rplants}` : '') +
    ` part=${zonePart}`;

  if (hitCap) {
    for (const r of allParts) tally(r);
    console.log(`CAPPED ${head} ${counts()} max_evals=${maxEvals} secs=${secs.toFixed(3)}`);
    process.exit(0);
  }

  if (allParts.length !== nTasks) throw new Error(`expected ${nTasks} tasks, got ${allParts.length}`);
  const byTask = new Array(nTasks);
  for (const r of allParts) byTask[r.task] = r;
  const get = (task) => {
    const r = byTask[task];
    if (!r) throw new Error(`missing task ${task}`);
    return r;
  };

  let tot0 = 0.0;
  let tot1 = 0.0;
  for (let idx = 0; idx < N_TOP; idx++) {
    const r = get(idx);
    tot0 = tot0 + r.acc0;
    tot1 = tot1 + r.acc1;
    tally(r);
  }
  for (let p = 0; p < nC; p++) {
    let c0 = 0.0;
    let c1 = 0.0;
    for (let b = 0; b < N_CTOP; b++) {
      const r = get(cubeBase + N_CTOP * p + b);
      c0 = c0 + r.acc0;
      c1 = c1 + r.acc1;
      tally(r);
    }
    if (p !== dropCube) {
      tot0 = tot0 + c0;
      tot1 = tot1 + c1;
    }
  }
  for (let m = 0; m < nN; m++) {
    let c0 = 0.0;
    let c1 = 0.0;
    for (let s = 0; s < shellOff[m + 1] - shellOff[m]; s++) {
      const r = get(shellBase + shellOff[m] + s);
      c0 = c0 + r.acc0;
      c1 = c1 + r.acc1;
      tally(r);
    }
    if (m !== dropShell) {
      tot0 = tot0 + c0;
      tot1 = tot1 + c1;
    }
  }

  const dRe = tot0 / TWO_PI_3;
  const dIm = tot1 / TWO_PI_3;
  const re = dRe + i0Re;
  const im = dIm + i0Im;
  const value = costOnly
    ? 're_bits=HIDDEN im_bits=HIDDEN d_re_bits=HIDDEN d_im_bits=HIDDEN i0_re_bits=HIDDEN i0_im_bits=HIDDEN'
    : `re_bits=${hex(re)} im_bits=${hex(im)} re=${re.toExponential(16)} im=${im.toExponential(16)} ` +
      `d_re_bits=${hex(dRe)} d_im_bits=${hex(dIm)} i0_re_bits=${hex(i0Re)} i0_im_bits=${hex(i0Im)}`;
  console.log(`OK ${head} ${value} ${counts()} secs=${secs.toFixed(3)}`);
}
