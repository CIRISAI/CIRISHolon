// THE HAND-6 DRIVER (SPEC_HAND6_DRIVE.md): light's lines at zero momentum on a fixed layout, the exterior grid and the
// origin's ball, from HAND-5's certified point (52 calls a mode). The calls run on the CPU kernel (kernel_h5.wasm, on
// worker threads) or on the device server (gpu/hand6_points, --rules); the host forms every sum in the binding order.
// usage: node hand6_drive.mjs <lam> <N> <plants> <threads> [--nr n --nc n --np n] [--hscale 0.5] [--plant-onesided]
//        [--plant-hball] [--rules path] [--slice s] [--dev-threads T] [--wasm path]
// amendment 6: the exterior on a tree of boxes, --layout path --order n [--mirror] [--points]; N is then the layout's count of boxes
import { readFileSync, existsSync, appendFileSync, writeFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PI, TWO_PI, psi, ballLayout, gaussLegendre } from './hand6_num.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const NL = 16; // the twelve combinations T[f][x] (3 f + x), then Z[f] = I(f, 0)
const NC = 52;
const TWO_PI_3 = (TWO_PI * TWO_PI) * TWO_PI;
const HMAX = 0.0009765625; // 2^-10 on the forms 0, 3, 5
const HMAX9 = 0.00048828125; // 2^-11 on the forms 9, 10, 11 (amendment 5)

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

// the step (section 1; amendment 5's cap; amendment 6: a box's least side)
function stepOf(r, hscale, hball, hmax, smin = Infinity) {
  let h;
  if (hball) h = r / 2.0;
  else { h = r / 64.0; if (smin / 64.0 < h) h = smin / 64.0; if (!(h < hmax)) h = hmax; }
  if (hscale !== 1.0) h = h * hscale;
  return h;
}

// the call j's field and momentum (section 1)
function callSpec(j, h) {
  const f = Math.floor(j / 13), c = j % 13;
  const q = [0.0, 0.0, 0.0];
  if (c > 0) {
    const x = Math.floor((c - 1) / 4), s = (c - 1) % 4;
    const h2 = h * 0.5;
    q[x] = s === 0 ? h : (s === 1 ? -h : (s === 2 ? h2 : -h2));
  }
  return { f, q };
}

// the sixteen lines of one mode from its 52 calls (section 1)
function linesOf(I, o, h, onesided, L) {
  const h2 = h * 0.5;
  for (let f = 0; f < 4; f++) {
    const i0 = I[o + 13 * f];
    for (let x = 0; x < 3; x++) {
      const b = o + 13 * f + 1 + 4 * x;
      let t;
      if (onesided) t = ((2.0 * (I[b] - i0)) / (h * h)) / 2.0;
      else {
        const sh = ((I[b] + I[b + 1]) - 2.0 * i0) / (2.0 * (h * h));
        const sh2 = ((I[b + 2] + I[b + 3]) - 2.0 * i0) / (2.0 * (h2 * h2));
        t = (4.0 * sh2 - sh) / 3.0;
      }
      L[3 * f + x] = t;
    }
    L[12 + f] = i0;
  }
}

// amendment 6: a layout's boxes in the file's order, six numbers a box (the centre, then the sides), and its shift
function readLayout(text) {
  const L = text.split('\n').filter((l) => l !== '' && l[0] !== '#');
  const m = /^shift ([01])$/.exec(L[0]);
  if (!m || L.length !== 65) throw new Error('not a layout');
  const s0 = PI * 0.5, org = -PI + Number(m[1]) * (s0 / 3.0);
  const out = [];
  for (let c = 0; c < 64; c++) {
    const t = L[1 + c];
    let p = 0;
    const go = (l, i) => {
      const a = 'xyz'.indexOf(t[p]);
      if (t[p] === '.' || t[p] === '-') {
        if (t[p++] === '-') return;
        const s = l.map((x) => s0 / 2 ** x);
        for (let b = 0; b < 3; b++) out.push(org + (i[b] + 0.5) * s[b]);
        out.push(s[0], s[1], s[2]);
        return;
      }
      if (a < 0 || p >= t.length) throw new Error(`the layout's cell ${c} ends badly at ${p}`);
      p++;
      for (let u = 0; u < 2; u++) { const l2 = [...l], i2 = [...i]; l2[a] += 1; i2[a] = 2 * i[a] + u; go(l2, i2); }
    };
    go([0, 0, 0], [c >> 4, (c >> 2) & 3, c & 3]);
    if (p !== t.length) throw new Error(`the layout's cell ${c} has text left over`);
  }
  return Float64Array.from(out);
}

// the modes of a unit: an exterior slab (u < N), or with a layout a box, or a radial node of the ball (u - N)
function unitModes(u, cfg) {
  const { N, H, lay, hmax } = cfg;
  const ks = [], ws = [];
  if (u < N && cfg.boxes) {
    const b = cfg.boxes.subarray(6 * u, 6 * u + 6), { nodes: x, weights: w } = cfg.rule, n = x.length;
    const smin = Math.min(b[3], b[4], b[5]);
    const h0 = b[3] * 0.5, h1 = b[4] * 0.5, h2 = b[5] * 0.5, vol = (h0 * h1) * h2;
    const at = (c, d) => { let k = c + d; if (k >= PI) k = k - TWO_PI; return cfg.mirror ? -k : k; };
    for (let i0 = 0; i0 < n; i0++) {
      const k0 = at(b[0], h0 * x[i0]);
      for (let i1 = 0; i1 < n; i1++) {
        const k1 = at(b[1], h1 * x[i1]);
        for (let i2 = 0; i2 < n; i2++) {
          const k2 = at(b[2], h2 * x[i2]);
          const r = Math.sqrt((k0 * k0 + k1 * k1) + k2 * k2);
          ks.push(k0, k1, k2, stepOf(r, cfg.hscale, false, hmax, smin));
          ws.push((vol * ((w[i0] * w[i1]) * w[i2])) * (1.0 - psi(r)));
        }
      }
    }
  } else if (u < N) {
    const k0 = -PI + (u + 0.5) * H;
    const w3 = (H * H) * H;
    for (let i1 = 0; i1 < N; i1++) {
      const k1 = -PI + (i1 + 0.5) * H;
      for (let i2 = 0; i2 < N; i2++) {
        const k2 = -PI + (i2 + 0.5) * H;
        const r = Math.sqrt((k0 * k0 + k1 * k1) + k2 * k2);
        ks.push(k0, k1, k2, stepOf(r, cfg.hscale, false, hmax));
        ws.push(w3 * (1.0 - psi(r)));
      }
    }
  } else {
    const p = u - N;
    const r = lay.rn[p];
    const h = stepOf(r, cfg.hscale, cfg.hball, hmax);
    for (let t = 0; t < lay.cn.length; t++) {
      const c = lay.cn[t];
      const s = Math.sqrt(1.0 - c * c);
      const wt = lay.cw[t] * lay.dphi;
      for (let v = 0; v < lay.cph.length; v++) {
        ks.push(r * (s * lay.cph[v]), r * (s * lay.sph[v]), r * c, h);
        ws.push(wt);
      }
    }
  }
  return { ks, ws };
}

// a unit's sixteen sums from its modes' calls, in mode order
function unitSums(ks, ws, I, onesided) {
  const acc = new Float64Array(NL);
  const L = new Float64Array(NL);
  const n = ws.length;
  for (let i = 0; i < n; i++) {
    linesOf(I, NC * i, ks[4 * i + 3], onesided, L);
    const w = ws[i];
    for (let l = 0; l < NL; l++) acc[l] = acc[l] + w * L[l];
  }
  return acc;
}

if (!isMainThread) {
  const { wasmBytes, lam, plants, cfgBase, units, form } = workerData;
  const X = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {}).exports;
  X.h5_init();
  // amendment 3: HAND-8's mass form, set once
  if (form) { if (X.h5_form(form) !== 1) throw new Error(`the kernel refused form ${form}`); }
  const dv = new DataView(X.memory.buffer);
  const OUT = X.h5_out_ptr();
  const cfg = { ...cfgBase, lay: ballLayout(cfgBase.nr, cfgBase.nc, cfgBase.np), rule: cfgBase.boxes ? gaussLegendre(cfgBase.order, -1.0, 1.0) : null };
  for (const u of units) {
    const { ks, ws } = unitModes(u, cfg);
    const n = ws.length;
    const I = new Float64Array(NC * n);
    for (let i = 0; i < n; i++) {
      const k0 = ks[4 * i], k1 = ks[4 * i + 1], k2 = ks[4 * i + 2], h = ks[4 * i + 3];
      for (let j = 0; j < NC; j++) {
        const { f, q } = callSpec(j, h);
        const rc = X.h5_eval_args(f, plants, lam, q[0], q[1], q[2], k0, k1, k2);
        const v = dv.getFloat64(OUT, true);
        if (rc !== 1 || !Number.isFinite(v)) throw new Error(`the point refused or is not finite at k = (${k0}, ${k1}, ${k2}), call ${j}`);
        I[NC * i + j] = v;
      }
    }
    // each unit as it is summed (amendment 2: the main thread checkpoints it)
    parentPort.postMessage({ u, acc: unitSums(ks, ws, I, cfg.onesided), n });
  }
  parentPort.postMessage({ done: true });
} else {
  const raw = process.argv.slice(2);
  const pos = [];
  const o = { noBall: false, noExt: false, nr: 48, nc: 48, np: 96, hscale: 1.0, onesided: false, hball: false, rules: null, slice: 0, devThreads: 32768, wasm: join(here, 'kernel_h5.wasm') };
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i];
    if (a === '--nr') o.nr = Number(raw[++i]);
    else if (a === '--nc') o.nc = Number(raw[++i]);
    else if (a === '--np') o.np = Number(raw[++i]);
    else if (a === '--hscale') o.hscale = Number(raw[++i]);
    else if (a === '--plant-onesided') o.onesided = true;
    else if (a === '--no-ball') o.noBall = true;
    else if (a === '--no-ext') o.noExt = true;
    else if (a === '--plant-hball') o.hball = true;
    else if (a === '--rules') o.rules = raw[++i];
    else if (a === '--slice') o.slice = Number(raw[++i]);
    else if (a === '--dev-threads') o.devThreads = Number(raw[++i]);
    else if (a === '--wasm') { o.wasm = raw[++i]; o.wasmSet = true; }
    else if (a === '--form') o.form = Number(raw[++i]);
    else if (a === '--checkpoint') o.checkpoint = raw[++i];
    else if (a === '--layout') o.layout = raw[++i];
    else if (a === '--order') o.order = Number(raw[++i]);
    else if (a === '--mirror') o.mirror = true;
    else if (a === '--points') o.points = true;
    else if (a.startsWith('--')) { console.error(`unknown option ${a}`); process.exit(2); }
    else pos.push(a);
  }
  if (pos.length !== 4) { console.error('usage: node hand6_drive.mjs <lam> <N> <plants> <threads> [options]'); process.exit(2); }
  const lam = Number(pos[0]), N = Number(pos[1]), plants = Number(pos[2]), threads = Number(pos[3]);
  // amendment 6: the layout, its digest and its count, which N must name
  let boxes = null, lstr = '';
  if (o.layout) {
    if (!(o.order >= 1 && o.order <= 16) || o.rules) throw new Error('--layout needs --order 1 to 16 and runs on the processor path');
    const body = readFileSync(o.layout, 'utf8').split('\n').filter((l) => l !== '' && l[0] !== '#').join('\n') + '\n';
    boxes = readLayout(body);
    if (boxes.length !== 6 * N) throw new Error(`N must be the layout's count of boxes, ${boxes.length / 6}`);
    lstr = ` layout=${createHash('sha256').update(body).digest('hex').slice(0, 16)} order=${o.order}${o.mirror ? ' mirror=1' : ''}`;
  } else if (o.order || o.mirror || o.points) throw new Error('--order, --mirror and --points need --layout');
  else if (!(N > 0 && N % 4 === 0)) throw new Error('N must be a positive multiple of 4');
  const cfgBase = { N, H: TWO_PI / N, nr: o.nr, nc: o.nc, np: o.np, hscale: o.hscale, hball: o.hball, onesided: o.onesided, hmax: ((o.form ?? 0) & 0xff) >= 9 ? HMAX9 : HMAX, boxes, order: o.order, mirror: !!o.mirror };
  const cfg = { ...cfgBase, lay: ballLayout(o.nr, o.nc, o.np), rule: boxes ? gaussLegendre(o.order, -1.0, 1.0) : null };
  if (o.points) {
    // every mode's k, step and weight, in order: their digest, their count and the weights' sum; no call of the kernel
    const H = createHash('sha256');
    let cnt = 0, vol = 0.0;
    for (let u = 0; u < N; u++) {
      const { ks, ws } = unitModes(u, cfg);
      const v = new Float64Array(5 * ws.length);
      for (let i = 0; i < ws.length; i++) { v[5 * i] = ks[4 * i]; v[5 * i + 1] = ks[4 * i + 1]; v[5 * i + 2] = ks[4 * i + 2]; v[5 * i + 3] = ks[4 * i + 3]; v[5 * i + 4] = ws[i]; vol = vol + ws[i]; }
      H.update(new Uint8Array(v.buffer));
      cnt += ws.length;
    }
    console.log(`POINTS N=${N}${lstr} form=${o.form ?? 0} hscale=${o.hscale} points_ext=${cnt} weight_bits=${hex(vol)} weight=${vol} sha256=${H.digest('hex')}`);
    process.exit(0);
  }
  const nUnits = N + 2 * o.nr;
  const sums = new Array(nUnits);
  const counts = new Array(nUnits);
  // --no-ext, --no-ball: the units of the other part only (the reader adds the parts of separate runs); the skipped units sum zero
  const active = (u) => (u < N ? !o.noExt : !o.noBall);
  for (let u = 0; u < nUnits; u++) if (!active(u)) { sums[u] = new Float64Array(NL); counts[u] = 0; }
  // amendment 2: the checkpoint, keyed without the device options
  const done = new Uint8Array(nUnits);
  let resumed = 0;
  if (![0, 3, 5, 0x103, 0x105, 9, 10, 11].includes(o.form ?? 0)) throw new Error('--form must be a form word: 0, 3, 5, 259, 261 (SPEC_HAND8_MASS_AMEND1) or 9, 10, 11 (SPEC_HAND6_DRIVE_AMEND4)');
  const form = o.form ?? 0;
  // amendment 4: HAND-9's kept forms on kernel_h9.wasm, on the processor path only (HAND9_AMEND1)
  if (form >= 9 && o.rules) throw new Error('--form 9, 10, 11 run on the processor path only (SPEC_HAND6_DRIVE_AMEND4): no --rules');
  if (form && !o.wasmSet) o.wasm = join(here, form >= 9 ? 'kernel_h9.wasm' : 'kernel_h8.wasm');
  const fstr = form ? ` form=${form}` : '';
  const key = `key lam=${pos[0]} N=${N} plants=${plants}${fstr}${lstr} nr=${o.nr} nc=${o.nc} np=${o.np} hscale=${o.hscale} onesided=${+o.onesided} hball=${+o.hball} no_ext=${+o.noExt} no_ball=${+o.noBall}`;
  if (o.checkpoint) {
    if (existsSync(o.checkpoint)) {
      const lines = readFileSync(o.checkpoint, 'utf8').split('\n');
      if (lines[0] !== key) throw new Error(`the checkpoint ${o.checkpoint} is for another run: ${lines[0]}`);
      for (const ln of lines.slice(1)) {
        const w = ln.trim().split(' ');
        if (w.length !== NL + 2) continue;
        if (!w.slice(2).every((x) => /^0x[0-9a-f]{16}$/.test(x))) continue;
        const u = Number(w[0]);
        if (!(u >= 0 && u < nUnits) || !active(u) || done[u]) continue;
        const acc = new Float64Array(NL);
        for (let l = 0; l < NL; l++) { bb[0] = BigInt(w[2 + l]); acc[l] = ff[0]; }
        sums[u] = acc; counts[u] = Number(w[1]); done[u] = 1; resumed++;
      }
    } else writeFileSync(o.checkpoint, key + '\n');
  }
  const hexs = (acc) => Array.from(acc, (v) => hex(v)).join(' ');
  const keep = (u, acc, n) => { if (o.checkpoint) appendFileSync(o.checkpoint, `${u} ${n} ${hexs(acc)}\n`); };
  const todo = (u) => active(u) && !done[u];
  if (o.checkpoint) console.error(`checkpoint: ${resumed} unit(s) taken from ${o.checkpoint}`);
  const t0 = process.hrtime.bigint();
  if (!o.rules) {
    const wasmBytes = readFileSync(o.wasm);
    const per = Array.from({ length: threads }, () => []);
    { let i = 0; for (let u = 0; u < nUnits; u++) if (todo(u)) per[(i++) % threads].push(u); }
    await Promise.all(per.filter((x) => x.length).map((units) => new Promise((res, rej) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasmBytes, lam, plants, cfgBase, units, form } });
      w.on('message', (r) => { if (r.done) res(); else { sums[r.u] = r.acc; counts[r.u] = r.n; keep(r.u, r.acc, r.n); } });
      w.once('error', rej);
    })));
  } else {
    const { runDevice } = await import('./hand6_device.mjs');
    await runDevice({ rules: o.rules, devThreads: o.devThreads, slice: o.slice, lam, plants, nUnits, active: todo,
      form: basename(o.rules) === 'hand8_points' ? form : null,
      modesOf: (u) => unitModes(u, cfg), sumsOf: (ks, ws, I) => unitSums(ks, ws, I, o.onesided), sums, counts, keep });
  }
  // the exterior's slabs in i0 order, the ball's radial nodes in p order (section 2)
  const ext = new Float64Array(NL), ball = new Float64Array(NL);
  let pext = 0, pball = 0;
  for (let u = 0; u < N; u++) { for (let l = 0; l < NL; l++) ext[l] = ext[l] + sums[u][l]; pext += counts[u]; }
  for (let p = 0; p < 2 * o.nr; p++) {
    const r = cfg.lay.rn[p];
    const wp = (cfg.lay.rw[p] * (r * r)) * psi(r);
    for (let l = 0; l < NL; l++) ball[l] = ball[l] + wp * sums[N + p][l];
    pball += counts[N + p];
  }
  const E = Array.from({ length: NL }, (_, l) => (ext[l] + ball[l]) / TWO_PI_3);
  const secs = Number(process.hrtime.bigint() - t0) / 1e9;
  const a0 = sums[N], a1 = sums[N + 1];
  console.log(`OK lam=${pos[0]} N=${N} plants=${plants}${fstr}${lstr} nr=${o.nr} nc=${o.nc} np=${o.np} hscale=${o.hscale}` +
    `${o.onesided ? ' plant=onesided' : ''}${o.hball ? ' plant=hball' : ''}${o.noExt ? ' no_ext=1' : ''}${o.noBall ? ' no_ball=1' : ''} points_ext=${pext} points_ball=${pball} kcalls=${NC * (pext + pball)} ` +
    E.map((v, l) => `E${l}_bits=${hex(v)}`).join(' ') + ' ' +
    Array.from({ length: NL }, (_, l) => `EXT${l}_bits=${hex(ext[l] / TWO_PI_3)} BALL${l}_bits=${hex(ball[l] / TWO_PI_3)}`).join(' ') + ' ' +
    `r0_bits=${hex(cfg.lay.rn[0])} r1_bits=${hex(cfg.lay.rn[1])} ` +
    Array.from({ length: NL }, (_, l) => `A0_${l}_bits=${hex(a0[l])} A1_${l}_bits=${hex(a1[l])}`).join(' ') +
    ` threads=${threads} secs=${secs.toFixed(3)}`);
}
