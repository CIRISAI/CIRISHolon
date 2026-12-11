// HAND-1 (stage B) integral driver, second form: the zone added up as an exterior and one cube for each singular
// centre (engine/kernel/SPEC_HAND1_DRIVE_AMEND2.md as amended by SPEC_HAND1_DRIVE_AMEND3.md).
// The integrand is the stage A WebAssembly kernel's `h1_eval_args` (and `h1_eval_box64` for exterior boxes that
// touch no cube). Every constant, order and sum follows amendment 3; the Rust twin is `hand1_drive2_ref`.
//
// usage:
//   node hand1_drive2.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals]
//        [--wasm path] [--cost-only] [--amax <f64>] [--drop-cube <p>] [--centres]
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

// Amendment 3 section 2: centres (flat, 3 per centre) and half-widths.
function geometry(nodeList, qVec, amax) {
  const n = 3 * nodeList.length;
  const c = new Float64Array(3 * n);
  let p = 0;
  for (const nd of nodeList) {
    for (const s of [0.0, 1.0, -1.0]) {
      for (let ax = 0; ax < 3; ax++) {
        let xa = nd[ax] + (s * qVec[ax]);
        if (xa >= PI) xa = xa - TWO_PI;
        else if (xa < -PI) xa = xa + TWO_PI;
        c[3 * p + ax] = xa;
      }
      p++;
    }
  }
  const a = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let dmin = Infinity;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      let dist = 0.0;
      for (let ax = 0; ax < 3; ax++) {
        const d = Math.abs(pd(c[3 * i + ax], c[3 * j + ax]));
        if (d > dist) dist = d;
      }
      if (dist < dmin) dmin = dist;
    }
    if (!(dmin >= 1e-6)) throw new Error(`centre ${i} coincides with another (dmin = ${dmin}): refused`);
    let ap = A_FRAC * dmin;
    if (ap > amax) ap = amax;
    a[i] = ap;
  }
  return { c, a, n };
}

if (!isMainThread) {
  const {
    wasmBytes, listId, field, plants, q0, q1, q2, extBoxTol, cubeBoxTol, maxEvalsStr,
    nextBuf, evalBuf, flagBuf, cenC, cenA, nC, nTasks,
  } = workerData;
  const maxEvals = BigInt(maxEvalsStr);
  const hasCap = maxEvals > 0n;
  const nextArr = new Int32Array(nextBuf);
  const evalArr = new BigInt64Array(evalBuf);
  const flagArr = new Int32Array(flagBuf);

  const mod = new WebAssembly.Module(wasmBytes);
  const inst = new WebAssembly.Instance(mod, {});
  const X = inst.exports;
  X.h1_init();
  const outPtr = X.h1_out_ptr();
  const dv = new DataView(X.memory.buffer);
  const evalArgs = X.h1_eval_args;
  const evalBox64 = X.h1_eval_box64 || null;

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

  function evalPoint(k0, k1, k2) {
    const rc = evalArgs(listId, field, plants, q0, q1, q2, k0, k1, k2);
    if (rc !== 1) throw new Error(`h1_eval_args refused (rc=${rc}) at k=(${k0},${k1},${k2})`);
    const v0 = dv.getFloat64(outPtr, true);
    const v1 = dv.getFloat64(outPtr + 8, true);
    if (!Number.isFinite(v0) || !Number.isFinite(v1)) {
      throw new Error(`non-finite integrand output (${v0},${v1}) at k=(${k0},${k1},${k2})`);
    }
    fV0 = v0;
    fV1 = v1;
  }

  // The exterior's candidates for one box, and g(k) among them (amendment 3 sections 3 and 4).
  const cand = new Int32Array(nC);
  let nCand = 0;

  function gAt(k0, k1, k2) {
    for (let i = 0; i < nCand; i++) {
      const p = cand[i];
      const ap = cenA[p];
      const d0 = Math.abs(pd(k0, cenC[3 * p]));
      if (!(d0 < ap)) continue;
      const d1 = Math.abs(pd(k1, cenC[3 * p + 1]));
      if (!(d1 < ap)) continue;
      const d2 = Math.abs(pd(k2, cenC[3 * p + 2]));
      if (!(d2 < ap)) continue;
      const w = (psi(d0 / ap) * psi(d1 / ap)) * psi(d2 / ap);
      return 1.0 - w;
    }
    return 1.0;
  }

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
    if (nCand === 0 && evalBox64) {
      // No point of the box lies in a cube: g = 1.0 at each, and 1.0 * v is v.
      const rc = evalBox64(listId, field, plants, q0, q1, q2, c0, c1, c2, h0, h1, h2);
      if (rc !== 1) throw new Error(`h1_eval_box64 refused (rc=${rc}) at c=(${c0},${c1},${c2})`);
      const r0 = dv.getFloat64(outPtr, true);
      const r1 = dv.getFloat64(outPtr + 8, true);
      if (!Number.isFinite(r0) || !Number.isFinite(r1)) {
        throw new Error(`non-finite box64 output (${r0},${r1}) at c=(${c0},${c1},${c2})`);
      }
      ruleR0 = r0;
      ruleR1 = r1;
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
          evalPoint(k0, k1, k2);
          const g = gAt(k0, k1, k2);
          r0 = r0 + (w * (g * fV0));
          r1 = r1 + (w * (g * fV1));
        }
      }
    }
    ruleR0 = r0;
    ruleR1 = r1;
  }

  // One cube's rule in the pyramid coordinates (t, al, be) (amendment 3 section 5).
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
          evalPoint(kk[0], kk[1], kk[2]);
          r0 = r0 + (w * (jw * fV0));
          r1 = r1 + (w * (jw * fV1));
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
    let r;
    if (task < N_TOP) {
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
    } else {
      const t = task - N_TOP;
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
    }
    results.push(r);
    if (r.hitCap) break;
  }

  parentPort.postMessage(results);
} else {
  const rawArgs = process.argv.slice(2);
  let wasmPath = join(here, 'kernel.wasm');
  let costOnly = false;
  let centresOnly = false;
  let amax = 0.25;
  let amaxStr = '0.25';
  let dropCube = -1;
  const pos = [];
  for (let i = 0; i < rawArgs.length; i++) {
    if (rawArgs[i] === '--wasm') {
      wasmPath = rawArgs[++i];
    } else if (rawArgs[i] === '--cost-only') {
      costOnly = true;
    } else if (rawArgs[i] === '--centres') {
      centresOnly = true;
    } else if (rawArgs[i] === '--amax') {
      amaxStr = rawArgs[++i];
      amax = parseF64(amaxStr);
    } else if (rawArgs[i] === '--drop-cube') {
      dropCube = parseIntArg(rawArgs[++i], 'drop-cube');
    } else if (rawArgs[i].startsWith('--')) {
      console.error(`unknown option: ${rawArgs[i]}`);
      process.exit(2);
    } else {
      pos.push(rawArgs[i]);
    }
  }
  if (pos.length < 7 || pos.length > 8) {
    console.error(
      'usage: node hand1_drive2.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] ' +
      '[--wasm path] [--cost-only] [--amax <f64>] [--drop-cube <p>] [--centres]'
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
  if (!(amax > 0.0)) throw new Error(`amax must be > 0: ${amax}`);

  const qVec = [0.0, 0.0, 0.0];
  qVec[axisQ] = q;
  const geo = geometry(nodes(listId), qVec, amax);
  const nC = geo.n;

  if (centresOnly) {
    const lines = [`centres list=${listId} axis=${axisQ} q=${hex(q)} amax=${hex(amax)} n=${nC}`];
    for (let p = 0; p < nC; p++) {
      lines.push(
        `centre p=${p} c0=${hex(geo.c[3 * p])} c1=${hex(geo.c[3 * p + 1])} c2=${hex(geo.c[3 * p + 2])} a=${hex(geo.a[p])}`
      );
    }
    console.log(lines.join('\n'));
    process.exit(0);
  }
  if (dropCube >= nC) throw new Error(`--drop-cube ${dropCube} out of range 0..${nC}`);

  const extBoxTol = ((tol / 2.0) * TWO_PI_3) / 512.0;
  const cubeTol = (tol * TWO_PI_3) / (2.0 * nC);
  const cubeBoxTol = cubeTol / 24.0;
  const nTasks = N_TOP + N_CTOP * nC;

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
          extBoxTol, cubeBoxTol,
          maxEvalsStr: maxEvals.toString(),
          nextBuf, evalBuf, flagBuf,
          cenC: geo.c, cenA: geo.a, nC, nTasks,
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
  const dropStr = dropCube >= 0 ? String(dropCube) : 'none';

  const ext = [0n, 0n, 0n];
  const cube = [0n, 0n, 0n];
  const tally = (r) => {
    const t = r.task < N_TOP ? ext : cube;
    t[0] += r.evals;
    t[1] += r.boxes;
    t[2] += r.capped;
  };
  const head =
    `list=${listId} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads}`;
  const counts = () =>
    `evals=${ext[0] + cube[0]} boxes=${ext[1] + cube[1]} capped=${ext[2] + cube[2]} ` +
    `ext_evals=${ext[0]} ext_boxes=${ext[1]} ext_capped=${ext[2]} ` +
    `cube_evals=${cube[0]} cube_boxes=${cube[1]} cube_capped=${cube[2]} ` +
    `centres=${nC} amax=${amaxStr} drop=${dropStr}`;

  if (hitCap) {
    for (const r of allParts) tally(r);
    console.log(`CAPPED ${head} ${counts()} max_evals=${maxEvals} secs=${secs.toFixed(3)}`);
    process.exit(0);
  }

  if (allParts.length !== nTasks) throw new Error(`expected ${nTasks} tasks, got ${allParts.length}`);
  const byTask = new Array(nTasks);
  for (const r of allParts) byTask[r.task] = r;

  let tot0 = 0.0;
  let tot1 = 0.0;
  for (let idx = 0; idx < N_TOP; idx++) {
    const r = byTask[idx];
    if (!r) throw new Error(`missing task ${idx}`);
    tot0 = tot0 + r.acc0;
    tot1 = tot1 + r.acc1;
    tally(r);
  }
  for (let p = 0; p < nC; p++) {
    let c0 = 0.0;
    let c1 = 0.0;
    for (let b = 0; b < N_CTOP; b++) {
      const r = byTask[N_TOP + N_CTOP * p + b];
      if (!r) throw new Error(`missing task ${N_TOP + N_CTOP * p + b}`);
      c0 = c0 + r.acc0;
      c1 = c1 + r.acc1;
      tally(r);
    }
    if (p !== dropCube) {
      tot0 = tot0 + c0;
      tot1 = tot1 + c1;
    }
  }

  const re = tot0 / TWO_PI_3;
  const im = tot1 / TWO_PI_3;
  const value = costOnly
    ? 're_bits=HIDDEN im_bits=HIDDEN'
    : `re_bits=${hex(re)} im_bits=${hex(im)} re=${re.toExponential(16)} im=${im.toExponential(16)}`;
  console.log(`OK ${head} ${value} ${counts()} secs=${secs.toFixed(3)}`);
}
