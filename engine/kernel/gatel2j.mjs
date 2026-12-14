// SPEC_L2_AMEND3 section 5 on the WebAssembly kernel: LJ1 (every pin of pinsl2j.json, written by the referee in kernel
// mode, holon-kernel-ref examples/pinl2.rs `pinl2 j`), LJ2 (a) (the `old` script), LJ5 (l2_vol_dir(d) = PART tot_3 of
// l2_dir(d) = CAL channel 4 of l2_cal_dir(d), bits, at the dir2 directions), the kernel's side of LJ3 (b) (npan, u0 and
// the inner panel edges recomputed here for rmin_k = 3, 4, 5), and the clamp count JP1 needs.
// The pins are cut into segments (each starts with `init`: a fresh kernel and l2_init); segments run in worker threads.
// usage: node gatel2j.mjs [kernel.wasm] [--only s,s] [--threads N] [--pins file]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));
const H2 = 0x1F10000, OUT = H2 + 0x100, PART = H2 + 0x200, CAL = H2 + 0x2C0, LIST = H2 + 0x300;
const S_C = 0x1F1D400;
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

if (!isMainThread) {
  const { wasm, segs } = workerData;
  const mod = new WebAssembly.Module(readFileSync(wasm));
  const res = [];
  for (const seg of segs) res.push(await runSeg(mod, seg));
  parentPort.postMessage(res);
} else {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const wasm = args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel.wasm');
  const only = opt('--only', null) ? new Set(opt('--only').split(',')) : null;
  const threads = Number(opt('--threads', '16'));
  const pins = JSON.parse(readFileSync(opt('--pins', join(here, 'pinsl2j.json')), 'utf8'));
  const segs = [];
  for (const c of pins.calls) { if (c.op === 'init') segs.push([]); else segs[segs.length - 1].push(c); }
  const todo = segs.map((s, i) => [i, s]).filter(([, s]) => !only || only.has(s[0].s));
  const parts = Array.from({ length: threads }, () => []);
  // heaviest first, round robin
  todo.sort((a, b) => b[1].length - a[1].length).forEach((t, i) => parts[i % threads].push(t));
  const results = (await Promise.all(parts.filter((p) => p.length).map((p) => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, segs: p.map((t) => t[1]) } });
    w.once('message', (m) => res(m.map((r, k) => ({ ...r, idx: p[k][0] })))); w.once('error', rej);
  })))).flat().sort((a, b) => a.idx - b.idx);
  const tally = {}; let ok1 = true, ok5 = true, ok2a = true, ok3b = true, imports = 0, pagesOk = true;
  const clamp = { points: 0, bound: 0 };
  for (const r of results) {
    const t = (tally[r.s] ??= { calls: 0, bad: 0, msgs: [] });
    t.calls += r.calls; t.bad += r.bad; if (t.msgs.length < 5) t.msgs.push(...r.msgs.slice(0, 5 - t.msgs.length));
    if (r.bad) ok1 = false;
    if (r.lj5bad) ok5 = false;
    if (r.s === 'old' && r.bad) ok2a = false;
    if (r.lj3bad) ok3b = false;
    clamp.points += r.clampPts; clamp.bound += r.clampBound;
    imports = Math.max(imports, r.imports); pagesOk &&= r.pagesOk;
    if (r.lj5bad || r.lj3bad) for (const m of r.msgs2) console.log('  ' + m);
  }
  for (const [s, t] of Object.entries(tally)) {
    console.log(`LJ1 ${s.padEnd(8)} ${t.bad ? 'FAIL' : 'PASS'}  ${t.calls} calls${t.bad ? `, ${t.bad} differ` : ''}`);
    for (const m of t.msgs) console.log('   ' + m);
  }
  const lj5n = results.reduce((s, r) => s + r.lj5n, 0), lj3n = results.reduce((s, r) => s + r.lj3n, 0);
  console.log(`point2 clamp count (JP1 needs some): ${clamp.bound} of ${clamp.points} pinned points have hz or hp on a clamp`);
  console.log(`GATE LJ1 (kernel against the referee, every pin) ${ok1 ? 'PASS' : 'FAIL'}`);
  if (!only || only.has('old')) console.log(`GATE LJ2a (the old script) ${ok2a ? 'PASS' : 'FAIL'}`);
  if (!only || only.has('dir2')) console.log(`GATE LJ5 (vol_dir = tot_3 = CAL_4, bits; ${lj5n} directions) ${ok5 ? 'PASS' : 'FAIL'}`);
  if (!only || only.has('rule2')) console.log(`LJ3b kernel side (npan, u0, the inner edges recomputed; ${lj3n} rules at rmin_k 3..5) ${ok3b ? 'PASS' : 'FAIL'}`);
  console.log(`LJ6 kernel side: imports ${imports}, 1786 pages before and after: ${imports === 0 && pagesOk ? 'PASS' : 'FAIL'}`);
  process.exit(ok1 && ok5 && ok3b && imports === 0 && pagesOk ? 0 : 1);
}

async function runSeg(mod, calls) {
  const inst = await WebAssembly.instantiate(mod, {});
  const X = inst.exports;
  const imports = WebAssembly.Module.imports(mod).length;
  const p0 = X.memory.buffer.byteLength / 65536;
  X.l2_init();
  const dv = () => new DataView(X.memory.buffer);
  const rd = (addr, k) => { const d = dv(), r = []; for (let i = 0; i < k; i++) r.push(hex(d.getFloat64(addr + 8 * i, true))); return r; };
  const i32 = (o) => dv().getInt32(H2 + o, true), f64 = (o) => dv().getFloat64(H2 + o, true);
  const R = { s: calls[0].s, calls: 0, bad: 0, msgs: [], lj5bad: 0, lj5n: 0, lj3bad: 0, lj3n: 0, msgs2: [], clampPts: 0, clampBound: 0, imports };
  const fail = (c, m) => { R.bad++; if (R.msgs.length < 5) R.msgs.push(`${c.s} ${c.op}(${c.a.join(',')}): ${m}`); };
  const snaps = [];
  const snap = () => Buffer.concat([Buffer.from(new Uint8Array(X.memory.buffer, H2, 0x100)), Buffer.from(new Uint8Array(X.memory.buffer, H2 + 0x1000, 0x6400))]);
  let dirv = null;
  for (const c of calls) {
    R.calls++;
    const a = c.a.map((v) => (typeof v === 'string' ? F(v) : v));
    let got = null;
    if (c.op === 'hdr') {
      got = [i32(52), i32(56), i32(60), hex(f64(64)), i32(72), i32(76), i32(80), i32(84), i32(88),
        hex(f64(104)), hex(f64(112)), hex(f64(120)), hex(f64(128)), i32(136), i32(140)].map(String);
      // LJ3 (b), the kernel's side: for rmin_k = 3, 4, 5, npan, u0 and the inner edges recomputed independently
      const rk = i32(136);
      if (rk >= 3 && rk <= 5) {
        R.lj3n++;
        const panel = f64(64), ngi = i32(60), npan = i32(80), u0 = f64(120);
        const u0g = Math.log(Math.pow(10, -rk)), npg = Math.ceil((0 - u0g) / panel);
        let bad = [];
        if (npan !== npg) bad.push(`npan ${npan}, recomputed ${npg}`);
        if (Math.abs(u0 - u0g) > 1e-14) bad.push(`u0 ${u0}, recomputed ${u0g}`);
        const d = dv();
        for (let i = 0; i < npg * ngi && bad.length < 3; i++) {
          const ip = Math.floor(i / ngi), ea = Math.exp(u0g + (0 - u0g) * ip / npg), eb = Math.exp(u0g + (0 - u0g) * (ip + 1) / npg);
          const r = d.getFloat64(H2 + 0x3000 + 16 * i, true);
          if (!(r >= ea * (1 - 1e-12) && r <= eb * (1 + 1e-12))) bad.push(`RIN r[${i}] = ${r} outside the recomputed panel ${ip} [${ea}, ${eb}]`);
        }
        if (bad.length) { R.lj3bad++; R.msgs2.push(`LJ3b kernel at rule ${got.join(',')}: ${bad.join('; ')}`); }
      }
    } else if (c.op === 'tabdig') {
      const L = 2 * (i32(52) + 1) * i32(56), nin = i32(80) * i32(60);
      const bytes = [new Uint8Array(X.memory.buffer, H2 + 0x1000, 16 * L), new Uint8Array(X.memory.buffer, H2 + 0x3000, 16 * nin),
        new Uint8Array(X.memory.buffer, H2 + 0x7000, 8 * (i32(52) + 2)), new Uint8Array(X.memory.buffer, H2 + 0x7200, 8 * (i32(72) + 2))];
      let x = 0xcbf29ce484222325n;
      for (const b of bytes) for (const y of b) { x ^= BigInt(y); x = (x * 0x100000001b3n) & 0xffffffffffffffffn; }
      got = ['0x' + x.toString(16).padStart(16, '0')];
    } else if (c.op === 'gl') {
      const n = a[0], base = S_C + (n === 10 ? 0x400 : n === 12 ? 0x500 : 0x600);
      got = [...rd(base, n), ...rd(base + 128, n)];
    } else if (c.op === 'snap') { snaps.push(snap()); continue; }
    else if (c.op === 'rule_eq') {
      const [p, q] = snaps.slice(-2);
      if (!(p && q && Buffer.compare(p, q) === 0)) fail(c, 'header or UW..ED_W bytes differ between l2_rule2(level settings, 6, 0) and l2_level(k)');
      continue;
    } else if (c.op === 'list') {
      const d = dv(), n = d.getInt32(H2 + 12, true);
      got = [String(n), String(d.getInt32(H2 + 16, true)), String(d.getInt32(H2 + 20, true)), String(d.getInt32(H2 + 24, true)), hex(d.getFloat64(H2 + 32, true))];
      for (let t = 0; t < n; t++) got.push(String(d.getInt32(LIST + 16 * t, true)), String(d.getInt32(LIST + 16 * t + 4, true)), hex(d.getFloat64(LIST + 16 * t + 8, true)));
    } else {
      const r = X[c.op](...a);
      if ('ret' in c) {
        const g = typeof c.ret === 'string' ? hex(r) : r;
        if (g !== c.ret) fail(c, `returned ${g}, pinned ${c.ret}`);
      }
      if (c.op === 'l2_dir') { got = rd(PART, 24); dirv = { d: a[0], tot3: got[3] }; }
      else if (c.op === 'l2_cal_dir') {
        got = rd(CAL, 8);
        if (c.s === 'dir2' && dirv && dirv.d === a[0]) {
          R.lj5n++;
          if (!(dirv.tot3 === dirv.vol && dirv.vol === got[4])) { R.lj5bad++; R.msgs2.push(`LJ5 d ${a[0]}: tot_3 ${dirv.tot3}, vol_dir ${dirv.vol}, CAL_4 ${got[4]}`); }
        }
      } else if (c.op === 'l2_vol_dir') { if (dirv && dirv.d === a[0]) dirv.vol = hex(r); }
      else if (c.op === 'l2_point') {
        got = rd(OUT, 10);
        const fac = f64(112), hz = F(c.out[8]) / fac, hp = F(c.out[9]) / fac;
        R.clampPts++;
        if (hz === 1e-13 || hz === 0.02 || hp === 1e-12 || hp === 0.02) R.clampBound++;
      } else if (c.op === 'l2_sigma') got = rd(OUT, 8);
      if ('refusals' in c && X.l2_refusals() !== c.refusals) fail(c, `refusals ${X.l2_refusals()}, pinned ${c.refusals}`);
    }
    if (got && c.out) {
      for (let i = 0; i < c.out.length; i++) if (got[i] !== c.out[i]) { fail(c, `value ${i}: ${got[i]}, pinned ${c.out[i]}`); break; }
      if (got.length !== c.out.length && c.op !== 'l2_dir') fail(c, `length ${got.length}, pinned ${c.out.length}`);
    }
  }
  R.pagesOk = p0 === 1786 && X.memory.buffer.byteLength / 65536 === 1786;
  return R;
}
