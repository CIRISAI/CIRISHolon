// HAND-1 (stage B) integral driver (engine/kernel/SPEC_HAND1_DRIVE.md).
// Calls the stage A WebAssembly kernel's `h1_eval_args` point export from Node worker threads,
// one top box of the 8 x 8 x 8 partition of [-pi, pi)^3 per task, reproducing `lorentz::cubature_box`
// with thread-count-independent bit-for-bit summation order.
//
// usage:
//   node hand1_drive.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] [--wasm path] [--cost-only]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));

// Binding constants (SPEC_HAND1_DRIVE.md section 1)
const PI = Math.PI; // 0x400921fb54442d18
const TWO_PI = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP = PI / 4.0; // 0x3fe921fb54442d18
const GX = new Float64Array([-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526]);
const GW = new Float64Array([0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538]);
const N_TOP = 512;
const MAX_DEPTH = 22;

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

if (!isMainThread) {
  const {
    wasmBytes, listId, field, plants, q0, q1, q2, boxTol, maxEvalsStr,
    nextBuf, evalBuf, flagBuf,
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

  // Preallocated LIFO stack (max depth 3..22 => at most 1 + 7*19 = 134 entries)
  const CAP = 256;
  const stC0 = new Float64Array(CAP), stC1 = new Float64Array(CAP), stC2 = new Float64Array(CAP);
  const stH0 = new Float64Array(CAP), stH1 = new Float64Array(CAP), stH2 = new Float64Array(CAP);
  const stV0 = new Float64Array(CAP), stV1 = new Float64Array(CAP);
  const stD = new Int32Array(CAP);

  // Scratch for the 8 children of one expansion
  const kc0 = new Float64Array(8), kc1 = new Float64Array(8), kc2 = new Float64Array(8);
  const kv0 = new Float64Array(8), kv1 = new Float64Array(8);

  let ruleR0 = 0.0;
  let ruleR1 = 0.0;

  function evalRule(c0, c1, c2, h0, h1, h2) {
    if (evalBox64) {
      const rc = evalBox64(listId, field, plants, q0, q1, q2, c0, c1, c2, h0, h1, h2);
      if (rc !== 1) {
        throw new Error(`h1_eval_box64 refused (rc=${rc}) at c=(${c0},${c1},${c2})`);
      }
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
          const rc = evalArgs(listId, field, plants, q0, q1, q2, k0, k1, k2);
          if (rc !== 1) {
            throw new Error(`h1_eval_args refused (rc=${rc}) at k=(${k0},${k1},${k2})`);
          }
          const v0 = dv.getFloat64(outPtr, true);
          const v1 = dv.getFloat64(outPtr + 8, true);
          if (!Number.isFinite(v0) || !Number.isFinite(v1)) {
            throw new Error(`non-finite integrand output (${v0},${v1}) at k=(${k0},${k1},${k2})`);
          }
          r0 = r0 + w * v0;
          r1 = r1 + w * v1;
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

  const results = [];
  for (;;) {
    if (hasCap && Atomics.load(flagArr, 0) !== 0) break;
    const idx = Atomics.add(nextArr, 0, 1);
    if (idx >= N_TOP) break;

    const ix = idx >> 6;
    const iy = (idx >> 3) & 7;
    const iz = idx & 7;

    const lo0 = (ix - 4) * STEP, hi0 = (ix - 3) * STEP;
    const lo1 = (iy - 4) * STEP, hi1 = (iy - 3) * STEP;
    const lo2 = (iz - 4) * STEP, hi2 = (iz - 3) * STEP;

    const c00 = (lo0 + hi0) / 2.0, c01 = (lo1 + hi1) / 2.0, c02 = (lo2 + hi2) / 2.0;
    const h00 = (hi0 - lo0) / 2.0, h01 = (hi1 - lo1) / 2.0, h02 = (hi2 - lo2) / 2.0;
    const vol0 = (h00 * h01) * h02;

    let acc0 = 0.0;
    let acc1 = 0.0;
    let boxes = 0n;
    let evals = 0n;
    let capped = 0n;
    let hitCap = false;

    if (!claimEvals(64n)) {
      hitCap = true;
      results.push({ idx, acc0, acc1, evals, boxes, capped, hitCap });
      break;
    }
    evalRule(c00, c01, c02, h00, h01, h02);
    boxes += 1n;
    evals += 64n;

    let sp = 0;
    stC0[sp] = c00; stC1[sp] = c01; stC2[sp] = c02;
    stH0[sp] = h00; stH1[sp] = h01; stH2[sp] = h02;
    stV0[sp] = ruleR0; stV1[sp] = ruleR1;
    stD[sp] = 3;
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
            evalRule(cc0, cc1, cc2, hc0, hc1, hc2);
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

      if ((err <= limit && d + 1 >= 3) || d + 1 >= MAX_DEPTH) {
        if (err > limit) {
          capped += 1n;
        }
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

    results.push({ idx, acc0, acc1, evals, boxes, capped, hitCap });
    if (hitCap) break;
  }

  parentPort.postMessage(results);
} else {
  const rawArgs = process.argv.slice(2);
  let wasmPath = join(here, 'kernel.wasm');
  let costOnly = false;
  const pos = [];
  for (let i = 0; i < rawArgs.length; i++) {
    if (rawArgs[i] === '--wasm') {
      wasmPath = rawArgs[++i];
    } else if (rawArgs[i] === '--cost-only') {
      costOnly = true;
    } else if (rawArgs[i].startsWith('--')) {
      console.error(`unknown option: ${rawArgs[i]}`);
      process.exit(2);
    } else {
      pos.push(rawArgs[i]);
    }
  }
  if (pos.length < 7 || pos.length > 8) {
    console.error(
      'usage: node hand1_drive.mjs <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] [--wasm path] [--cost-only]'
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

  if (listId < 0 || listId > 4) throw new Error(`list_id out of range 0..4: ${listId}`);
  if (field < 0 || field > 3) throw new Error(`field out of range 0..3: ${field}`);
  if (axisQ < 0 || axisQ > 2) throw new Error(`axis_q out of range 0..2: ${axisQ}`);
  if (!(tol > 0.0)) throw new Error(`tol must be > 0: ${tol}`);
  if ((plants & ~0x0f) !== 0) throw new Error(`invalid plant bits: ${plants}`);
  if (threads < 1) throw new Error(`threads must be >= 1: ${threads}`);
  if (maxEvals < 0n) throw new Error(`max_evals must be >= 0: ${maxEvals}`);

  const qVec = [0.0, 0.0, 0.0];
  qVec[axisQ] = q;
  const boxTol = (tol * TWO_PI_3) / 512.0;

  const wasmBytes = readFileSync(wasmPath);
  const nextBuf = new SharedArrayBuffer(4);
  const evalBuf = new SharedArrayBuffer(8);
  const flagBuf = new SharedArrayBuffer(4);

  const t0 = process.hrtime.bigint();
  const nWorkers = Math.min(threads, N_TOP);
  const workerPromises = [];
  for (let w = 0; w < nWorkers; w++) {
    workerPromises.push(new Promise((resolve, reject) => {
      const worker = new Worker(fileURLToPath(import.meta.url), {
        workerData: {
          wasmBytes,
          listId,
          field,
          plants,
          q0: qVec[0],
          q1: qVec[1],
          q2: qVec[2],
          boxTol,
          maxEvalsStr: maxEvals.toString(),
          nextBuf,
          evalBuf,
          flagBuf,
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

  let totalEvals = 0n;
  let totalBoxes = 0n;
  let totalCapped = 0n;

  if (hitCap) {
    for (const r of allParts) {
      totalEvals += r.evals;
      totalBoxes += r.boxes;
      totalCapped += r.capped;
    }
    console.log(
      `CAPPED list=${listId} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads} ` +
      `evals=${totalEvals} boxes=${totalBoxes} capped=${totalCapped} max_evals=${maxEvals} secs=${secs.toFixed(3)}`
    );
    process.exit(0);
  }

  if (allParts.length !== N_TOP) {
    throw new Error(`expected ${N_TOP} top boxes, got ${allParts.length}`);
  }
  const byIdx = new Array(N_TOP);
  for (const r of allParts) {
    byIdx[r.idx] = r;
  }

  let tot0 = 0.0;
  let tot1 = 0.0;
  for (let idx = 0; idx < N_TOP; idx++) {
    const r = byIdx[idx];
    if (!r) throw new Error(`missing top box ${idx}`);
    tot0 = tot0 + r.acc0;
    tot1 = tot1 + r.acc1;
    totalEvals += r.evals;
    totalBoxes += r.boxes;
    totalCapped += r.capped;
  }

  const re = tot0 / TWO_PI_3;
  const im = tot1 / TWO_PI_3;

  if (costOnly) {
    console.log(
      `OK list=${listId} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads} ` +
      `re_bits=HIDDEN im_bits=HIDDEN evals=${totalEvals} boxes=${totalBoxes} capped=${totalCapped} secs=${secs.toFixed(3)}`
    );
  } else {
    console.log(
      `OK list=${listId} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads} ` +
      `re_bits=${hex(re)} im_bits=${hex(im)} re=${re.toExponential(16)} im=${im.toExponential(16)} ` +
      `evals=${totalEvals} boxes=${totalBoxes} capped=${totalCapped} secs=${secs.toFixed(3)}`
    );
  }
}
