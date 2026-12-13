// The gates of tier LADDER (SPEC_LADDER.md section 8): G-L0 to G-L7, each with its number and verdict.
// usage: node gate_ladder.mjs [kernel_ladder.wasm] [--pins FILE] [--l6c FILE] [--time]
//   --pins: the G-L1 pin file (default ./pins_ladder.json, written by the referee's example pin_ladder).
//   --l6c:  the output of the referee's own test of G-L6c (default ./build/ladder_l6c.txt), written by
//           cargo test --release -p holon-kernel-ref --lib ladder::tests::g_l6c -- --nocapture
//   --time: also time one frame of each scene (WALK at hop 3, MEET); not a gate.
// G-L2 loads ./kernel.wasm (the base kernel) beside the module. Exit 0 only when every gate is green.
import { readFileSync, existsSync, createReadStream } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const flagArgs = new Set();
for (const n of ['--pins', '--l6c']) { const i = argv.indexOf(n); if (i >= 0) { flagArgs.add(i); flagArgs.add(i + 1); } }
const wasmPath = argv.find((a, i) => !a.startsWith('--') && !flagArgs.has(i)) ?? join(here, 'kernel_ladder.wasm');
const pinsPath = opt('--pins', join(here, 'pins_ladder.json'));
const l6cPath = opt('--l6c', join(here, 'build', 'ladder_l6c.txt'));
const doTime = argv.includes('--time');

// ---- layout (SPEC_LADDER section 2) ------------------------------------------------------------------
const CELLS = 0x1000, PAIR = 0xAC00, FLASH = 0xB000, OUT = 0xC800, STYLE = 0xD000, PAINT = 0xD100, MARKS = 0x10000;
const WIDTH = 601, MB = 52;
const EXPORTS = ['memory', 'ld_walk_init', 'ld_meet_init', 'ld_meet_set', 'ld_set_lanes', 'ld_set_cls', 'ld_set_a',
  'ld_frame', 'ld_marks', 'ld_marks_ptr', 'ld_mark_count', 'ld_digest', 'ld_out', 'ld_norm', 'ld_norm_class',
  'ld_left', 'ld_left_class', 'ld_mean', 'ld_mean_class', 'ld_share', 'ld_t', 'ld_style', 'ld_paint',
  'ld_style_reset', 'ld_set_budget'];
const C3 = 0.5773502691896257;

// ---- bits ------------------------------------------------------------------------------------------
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt('0x' + s); return ff[0]; };
const bitsOf = (x) => { ff[0] = x; return bb[0]; };
const hexOf = (x) => bitsOf(x).toString(16).padStart(16, '0');
const same = (x, y) => bitsOf(x) === bitsOf(y);
const fmt = (x) => (x === 0 ? '0' : Math.abs(x).toExponential(2));

const bytes = readFileSync(wasmPath);
const module = new WebAssembly.Module(bytes);
const fresh = () => new WebAssembly.Instance(module, {}).exports;
const results = [];
const report = (id, ok, number) => { results.push(ok); console.log(`${id}: ${ok ? 'GREEN' : 'RED'}  ${number}`); };
const mem = (X) => new Uint8Array(X.memory.buffer);
const dv = (X) => new DataView(X.memory.buffer);
const pairOf = (X) => { const d = dv(X), r = []; for (let k = 0; k < 24; k++) r.push(d.getFloat64(PAIR + 8 * k, true)); return r; };
const outOf = (X, k) => dv(X).getFloat64(OUT + 8 * k, true);
const cellsOf = (X) => mem(X).slice(CELLS, CELLS + WIDTH * 32);
const cellF = (X, i, f) => dv(X).getFloat64(CELLS + 32 * i + 8 * f, true);

// ---- G-L0, the build ---------------------------------------------------------------------------------
{
  const v = spawnSync('wasm-tools', ['validate', wasmPath], { encoding: 'utf8' });
  const parsed = v.status === 0;
  const imports = WebAssembly.Module.imports(module).length;
  const names = WebAssembly.Module.exports(module).map((e) => e.name).sort();
  const want = [...EXPORTS].sort();
  const exact = names.length === want.length && names.every((n, i) => n === want[i]);
  const X = fresh();
  const pages = X.memory.buffer.byteLength / 65536;
  let grows = true; try { X.memory.grow(1); } catch { grows = false; }
  report('G-L0 build', parsed && imports === 0 && pages === 4 && !grows && exact,
    `wasm-tools ${parsed ? 'accepts' : 'refuses'}; ${imports} imports; ${pages} pages, ${grows ? 'grows' : 'max 4'}; ` +
    `${names.length} exports${exact ? ', section 7 exactly' : ` (extra: ${names.filter((n) => !want.includes(n))}; missing: ${want.filter((n) => !names.includes(n))})`}`);
}

// ---- G-L1, the pins; G-L3 rides on the same runs ----------------------------------------------------
const b64 = (s) => Buffer.from(s, 'base64');
const meetHeads = [];
{
  let calls = 0, bad = 0, first = null;
  let l3Worst = 0, l3Pins = 0, l3Bad = 0;
  if (!existsSync(pinsPath)) {
    report('G-L1 pins', false, `no pin file ${pinsPath}`);
    report('G-L3 the count', false, 'no pin file');
  } else {
    const rl = createInterface({ input: createReadStream(pinsPath), crlfDelay: Infinity });
    let head = true;
    for await (const line of rl) {
      if (!line) continue;
      const o = JSON.parse(line);
      if (head) { head = false; continue; }
      const walk = o.scene === 'walk';
      const X = fresh();
      const prev = {};
      let n0 = null, pinWorst = 0;
      if (!walk) {
        const a0 = o.calls[0].args.map(F), a1 = o.calls[1].args;
        meetHeads.push({ t: a0.slice(0, 3), p: a0.slice(3, 6), s: a1.slice(0, 7).map(F), kept: a1[7] });
      }
      o.calls.forEach((c, ci) => {
        calls++;
        const where = (what) => `script ${o.script} call ${ci} (${c.fn}) ${what}`;
        const miss = (what) => { bad++; if (!first) first = where(what); };
        // the call
        const args = c.args.map((a) => (typeof a === 'string' ? F(a) : a));
        const ret = X[c.fn](...args);
        if (c.ret !== undefined && ret !== c.ret) miss(`result ${ret} against ${c.ret}`);
        // the regions
        const m = mem(X);
        const mc = dv(X).getInt32(16, true);
        const regions = [['header', 0, 160], ...(walk ? [['cells', CELLS, WIDTH * 32], ['flash', FLASH, WIDTH * 8]] : [['pair', PAIR, 192]]),
          ['out', OUT, 256], ['style', STYLE, 128], ['paint', PAINT, 32], ['marks', MARKS, mc * MB]];
        for (const [name, base, len] of regions) {
          const want = c[name] === '=' ? prev[name] : b64(c[name]);
          prev[name] = want;
          const got = m.subarray(base, base + len);
          if (want.length !== got.length) { miss(`${name}: ${got.length} bytes against ${want.length}`); continue; }
          for (let k = 0; k < len; k++) {
            if (got[k] !== want[k]) {
              miss(name === 'marks' ? `marks: record ${Math.floor(k / MB)}, byte ${k % MB}` : `${name}: byte ${k}`);
              break;
            }
          }
        }
        const dg = BigInt.asUintN(64, X.ld_digest()).toString(16).padStart(16, '0');
        if (dg !== c.digest) miss(`digest ${dg} against ${c.digest}`);
        const ks = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 31, 32];
        ks.forEach((k, j) => { if (hexOf(X.ld_out(k)) !== c.ld_out[j]) miss(`ld_out(${k})`); });
        if (walk) {
          if (hexOf(X.ld_norm()) !== c.norm) miss('ld_norm');
          if (hexOf(X.ld_left()) !== c.left) miss('ld_left');
          if (hexOf(X.ld_mean()) !== c.mean) miss('ld_mean');
          [-1, 0, 1, 2, 3].forEach((k, j) => {
            if (hexOf(X.ld_norm_class(k)) !== c.norm_class[j]) miss(`ld_norm_class(${k})`);
            if (hexOf(X.ld_left_class(k)) !== c.left_class[j]) miss(`ld_left_class(${k})`);
            if (hexOf(X.ld_mean_class(k)) !== c.mean_class[j]) miss(`ld_mean_class(${k})`);
          });
          let j = 0;
          for (let m1 = -1; m1 <= 3; m1++) for (let m2 = -1; m2 <= 3; m2++) for (let p = 0; p < 2; p++) {
            if (hexOf(X.ld_share(m1, m2, p)) !== c.share[j]) miss(`ld_share(${m1}, ${m2}, ${p})`);
            j++;
          }
          // G-L3: the count against the script's own count at t = 0
          const t = X.ld_t();
          if (t === 0n && n0 === null) n0 = X.ld_norm();
          if (t <= 40n && n0 !== null) pinWorst = Math.max(pinWorst, Math.abs(X.ld_norm() - n0));
        }
      });
      if (walk) { l3Pins++; l3Worst = Math.max(l3Worst, pinWorst); if (!(pinWorst <= 1e-12)) l3Bad++; }
    }
    report('G-L1 pins', bad === 0 && calls > 0, `${calls} calls of 128 scripts, ${bad} differing${first ? `; first: ${first}` : ''}`);
    report('G-L3 the count', l3Bad === 0 && l3Pins === 64, `${l3Pins} WALK pins, worst |norm - N0| = ${fmt(l3Worst)} (bar 1e-12), ${l3Bad} over`);
  }
}

// ---- G-L2, the base kernel's law ----------------------------------------------------------------------
{
  const basePath = join(here, 'kernel.wasm');
  const B = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(basePath)), {}).exports;
  let comps = 0, bad = 0, first = null;
  for (const a of [0.6, 0.8, 1.0]) {
    B.init(a); B.set_view(1.0, 601);
    const X = fresh();
    X.ld_walk_init(1, 1, 0, 601, 0, 0, a);
    for (let f = 1; f <= 300; f++) {
      B.frame(1); X.ld_frame(1);
      const bc = new Uint8Array(B.memory.buffer, CELLS, WIDTH * 32), lc = cellsOf(X);
      comps++;
      let eq = true;
      for (let k = 0; k < lc.length; k++) if (bc[k] !== lc[k]) { eq = false; if (!first) first = `a ${a} frame ${f} byte ${k}`; break; }
      if (!eq) bad++;
    }
  }
  report('G-L2 base law', bad === 0 && comps === 900, `${comps} comparisons of CELLS with kernel.wasm, ${bad} differing${first ? `; first ${first}` : ''}`);
}

// ---- G-L4, each class is a copy of the walk ------------------------------------------------------------
{
  const base = fresh(); base.ld_walk_init(1, 1, 0, 600, 1, 6, 0.8); base.ld_frame(40);
  const bcell = (i, f) => cellF(base, i, f);
  let bad = 0, first = null, meanWorst = 0, comps = 0;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (let cls = 0; cls < 3; cls++) {
    const X = fresh(); X.ld_walk_init(3, 3, cls, 600, 1, 2, 0.8); X.ld_frame(40);
    for (let k = 0; k < 3; k++) {
      if (k === cls) continue;
      if (!same(X.ld_left_class(k), 0.0)) miss(`cls ${cls}: class ${k} left part ${X.ld_left_class(k)}`);
      const nz = [];
      for (let i = k; i < 600; i += 3) { let z = true; for (let f = 0; f < 4; f++) if (cellF(X, i, f) !== 0) z = false; if (!z) nz.push(i); }
      if (nz.length !== 1 || nz[0] !== 270 + k) miss(`cls ${cls}: class ${k} cells ${nz.slice(0, 4)}`);
      if (!(cellF(X, 270 + k, 0) === C3 && same(cellF(X, 270 + k, 1), 0))) miss(`cls ${cls}: cell ${270 + k} r`);
      const dm = Math.abs(X.ld_mean_class(k) - (270 + k)); meanWorst = Math.max(meanWorst, dm);
      if (!(dm <= 1e-12)) miss(`cls ${cls}: mean of class ${k} off by ${dm}`);
    }
    for (let j = -50; j <= 149; j++) {
      comps++;
      for (let f = 0; f < 4; f++) if (!same(cellF(X, 150 + cls + 3 * j, f), bcell(150 + j, f))) { miss(`cls ${cls}: read class cell j ${j} differs from the hop-one run`); break; }
    }
  }
  report('G-L4 copies', bad === 0, `3 classes; other classes' left 0.0 exact, one cell each at 270 + k with r = (C3, 0); mean worst ${fmt(meanWorst)} (bar 1e-12); ${comps} read-class cells bit for bit with the hop-one run; ${bad} failing${first ? `; first: ${first}` : ''}`);
}

// ---- G-L5, the third -------------------------------------------------------------------------------------
{
  let bad = 0, first = null, dWorst = 0, sWorst = 0, oWorst = 0, lWorst = 0, runs = 0;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (let cls = 0; cls < 3; cls++) {
    const X = fresh(); X.ld_walk_init(3, 3, cls, 600, 1, 2, 0.8);
    let sum = 0;
    for (let m = 0; m < 3; m++) {
      const s = X.ld_share(m, m, 0); const d = Math.abs(s - 1 / 3); dWorst = Math.max(dWorst, d);
      if (!(d <= 1e-15)) miss(`cls ${cls} m ${m}: diagonal ${s}`);
      if (!same(X.ld_share(m, m, 1), 0.0)) miss(`cls ${cls} m ${m}: part 1 ${X.ld_share(m, m, 1)}`);
      sum += s;
    }
    const sd = Math.abs(sum - 1); sWorst = Math.max(sWorst, sd); if (!(sd <= 1e-15)) miss(`cls ${cls}: diagonals sum ${sum}`);
    for (let m1 = 0; m1 < 3; m1++) for (let m2 = 0; m2 < 3; m2++) if (m1 !== m2) {
      const p = X.ld_share(m1, m2, 0), q = X.ld_share(m1, m2, 1); const d = Math.abs(p * p + q * q - 1 / 9);
      oWorst = Math.max(oWorst, d); if (!(d <= 1e-15)) miss(`cls ${cls}: off-diagonal ${m1},${m2}`);
    }
    for (let m = 0; m < 3; m++) {
      const W = fresh(); W.ld_walk_init(3, 3, cls, 600, 1, 3 + m, 0.8); W.ld_frame(1); runs++;
      const left = W.ld_left(); const d = Math.abs(left - 0.36 / 3); lWorst = Math.max(lWorst, d);
      if (!(d <= 1e-15)) miss(`cls ${cls} start ${3 + m}: left ${left}`);
      const turned = dv(W).getFloat64(152, true);
      if (!same(turned, left)) miss(`cls ${cls} start ${3 + m}: turned ${turned} is not ld_left ${left}`);
    }
  }
  report('G-L5 the third', bad === 0 && runs === 9, `diagonal worst ${fmt(dWorst)}, three-sum worst ${fmt(sWorst)}, off-diagonal worst ${fmt(oWorst)}, ` +
    `${runs} walk runs left worst ${fmt(lWorst)} (bars 1e-15), turned = ld_left exact${bad ? `; ${bad} failing; first: ${first}` : ''}`);
}

// ---- the meeting -------------------------------------------------------------------------------------------
const c2 = Math.cos(0.4), s2 = Math.sin(0.4);
const meet = (t, p, cc, ss, pump, kept, cT = 1, sT = 0, cP = 1, sP = 0) => {
  const X = fresh(); X.ld_meet_init(t[0], t[1], t[2], p[0], p[1], p[2]); X.ld_meet_set(cc, ss, cT, sT, cP, sP, pump, kept); return X;
};
// G-L6
{
  const X = meet([0.6, 0, 0.8], [0.8, 0, 0.6], c2, s2, 0, 1);
  X.ld_frame(2); const before = pairOf(X);
  X.ld_frame(1);
  const e0 = Math.abs(outOf(X, 0) - 0.6 * Math.sqrt(c2 * c2 + s2 * s2 * 0.36));
  const e2 = Math.abs(outOf(X, 2) - 0.8 * Math.sqrt(c2 * c2 + s2 * s2 * 0.64));
  X.ld_frame(49);
  const meetings = dv(X).getInt32(144, true);
  const ew = Math.abs(outOf(X, 4) - 3);
  const pr = pairOf(X);
  const line = same(pr[2], 0.8) && same(pr[5], 0.6);
  X.ld_meet_set(c2, -s2, 1, 0, 1, 0, 0, 1); X.ld_frame(50);
  const back = pairOf(X); let eb = 0; for (const k of [0, 1, 2, 3, 4, 5]) eb = Math.max(eb, Math.abs(back[k] - before[k]));
  report('G-L6 whole and line', e0 <= 1e-14 && e2 <= 1e-14 && meetings === 50 && ew <= 1e-12 && line && eb <= 1e-12,
    `first read |OUT0| err ${fmt(e0)}, |OUT2| err ${fmt(e2)} (bar 1e-14); ${meetings} reads, whole off 3 by ${fmt(ew)} (bar 1e-12); ` +
    `aT[2], aP[2] ${line ? 'kept exact' : 'MOVED'}; 50 back returns within ${fmt(eb)} (bar 1e-12)`);
}
// G-L6b
{
  let X = meet([1, 0, 0], [0, 0, 1], c2, s2, 0, 1); X.ld_frame(3); let p = pairOf(X);
  const e1 = Math.max(Math.abs(p[0] - c2), Math.abs(p[1] - s2), Math.abs(p[2]));
  X = meet([0, 0.6, 0.8], [0, 0.8, 0.6], c2, s2, 0, 1); X.ld_frame(3); p = pairOf(X);
  const e2 = Math.max(Math.abs(p[0] - -0.36 * s2), Math.abs(p[3] - -0.64 * s2));
  report('G-L6b sense', e1 <= 1e-15 && e2 <= 1e-15, `aT = (c2, s2, 0) err ${fmt(e1)}; aT[0] = -0.36 s2, aP[0] = -0.64 s2 err ${fmt(e2)} (bar 1e-15, signed)`);
}
// G-L6c, the referee's own test
{
  let ok = false, num = `no result file ${l6cPath}`;
  if (existsSync(l6cPath)) {
    const t = readFileSync(l6cPath, 'utf8');
    const w = t.match(/G-L6c worst (\S+)/);
    ok = /g_l6c_step_through_4x4 \.\.\. ok/.test(t) || /test result: ok\. 1 passed; 0 failed/.test(t);
    num = `cargo test g_l6c_step_through_4x4 ${ok ? 'ok' : 'FAILED'}; 64 pairs, 15 numbers each, worst ${w ? w[1] : '?'} (bar 1e-14)`;
  }
  report('G-L6c the step', ok, num);
}
// G-L6d
{
  let worst = 0, n = 0, bad = 0;
  for (const h of meetHeads.slice(0, 8)) {
    const X = meet(h.t, h.p, h.s[0], h.s[1], 0, 1, h.s[2], h.s[3], h.s[4], h.s[5]);
    X.ld_frame(2); n++;
    const p = pairOf(X);
    if (dv(X).getInt32(144, true) !== 0) bad++;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) worst = Math.max(worst, Math.abs(p[6 + 3 * i + j] - p[i] * p[3 + j]));
  }
  report('G-L6d own turns', n === 8 && bad === 0 && worst <= 1e-15, `${n} pins, before any read, worst |C - aT aP| = ${fmt(worst)} (bar 1e-15)`);
}
// G-L6e
{
  let n = 0, bad = 0, first = null;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (const h of meetHeads.slice(0, 8)) {
    const X = meet(h.t, h.p, h.s[0], h.s[1], 0.25, 0);
    X.ld_frame(3); n++;
    const r = pairOf(X);
    X.ld_frame(1);
    const q = pairOf(X), d = dv(X);
    for (let i = 0; i < 3; i++) {
      if (!(q[21 + i] === r[3 + i])) miss(`pin ${n}: GONE[${i}]`);
      if (!(q[i] === r[i] + 0.25 * (q[15 + i] - r[i]))) miss(`pin ${n}: aT[${i}]`);
      if (!(q[3 + i] === q[18 + i])) miss(`pin ${n}: aP[${i}]`);
      for (let j = 0; j < 3; j++) if (!(q[6 + 3 * i + j] === q[i] * q[18 + j])) miss(`pin ${n}: C[${3 * i + j}]`);
    }
    if (d.getInt32(148, true) !== 0) miss(`pin ${n}: gone_age ${d.getInt32(148, true)}`);
    if (d.getInt32(140, true) !== 10) miss(`pin ${n}: xP ${d.getInt32(140, true)}`);
    if (d.getInt32(72, true) !== 0) miss(`pin ${n}: met`);
  }
  report('G-L6e letting go', n === 8 && bad === 0, `${n} pins: GONE, the pumped aT, aP0, C = aT aP0 exact, gone_age 0, xP 10, met 0; ${bad} failing${first ? `; first: ${first}` : ''}`);
}

// ---- G-L7, the marks' fields -----------------------------------------------------------------------------
{
  const X = fresh();
  X.ld_walk_init(3, 3, 1, 600, 1, 2, 0.8); X.ld_set_lanes(1.0); X.ld_paint(1, 0x00FF8040);
  const count = X.ld_frame(5);
  const d = dv(X), m = mem(X);
  const rec = (k) => ({ kind: m[MARKS + MB * k + 48], x: d.getFloat32(MARKS + MB * k, true), y: d.getFloat32(MARKS + MB * k + 4, true),
    rgb: [m[MARKS + MB * k + 40], m[MARKS + MB * k + 41], m[MARKS + MB * k + 42]], tag: d.getUint32(MARKS + MB * k + 44, true) });
  const paint = (k) => [m[PAINT + 4 * k], m[PAINT + 4 * k + 1], m[PAINT + 4 * k + 2]];
  const eq3 = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  let bad = 0, first = null; const miss = (w) => { bad++; if (!first) first = w; };
  let combs = 0, cellsSeen = 0;
  for (let k = 0; k < count - 3; k++) {
    const r = rec(k);
    if (r.kind === 4) { combs++; if (r.y !== 0) miss(`comb record ${k} y ${r.y}`); }
    if (r.kind === 5) {
      cellsSeen++;
      const i = Math.round(r.x + 299.5), c = i % 3;
      if (r.y !== Math.fround((c - 1) * 3.0)) miss(`cell record ${k} (class ${c}) y ${r.y}`);
      if (!eq3(r.rgb, paint(c))) miss(`cell record ${k} (class ${c}) colour ${r.rgb}`);
    }
  }
  if (combs !== 200) miss(`${combs} comb marks`);
  if (!eq3(paint(1), [64, 128, 255])) miss(`PAINT 1 ${paint(1)}`);
  for (let k = 0; k < 3; k++) {
    const r = rec(count - 3 + k);
    if (r.kind !== 7 || r.tag !== 1 + k || r.y !== Math.fround((k - 1) * 3.0) || !eq3(r.rgb, paint(k))) miss(`holon ${k}: kind ${r.kind} tag ${r.tag} y ${r.y} colour ${r.rgb}`);
  }
  X.ld_set_budget(16);
  const n2 = X.ld_marks();
  let untagged = 0, tagged = 0;
  for (let k = 0; k < n2; k++) (rec(k).tag === 0 ? untagged++ : tagged++);
  if (n2 !== 11 || untagged !== 8 || tagged !== 3) miss(`budget 16: ${n2} marks, ${untagged} untagged, ${tagged} tagged`);
  report('G-L7 marks', bad === 0, `${count} marks: ${combs} combs at y 0, ${cellsSeen} cells in their lanes and paint (class 1: ${paint(1)}), 3 holons tagged 1 to 3; ` +
    `budget 16: ${n2} marks (${untagged} untagged, ${tagged} holons)${bad ? `; ${bad} failing; first: ${first}` : ''}`);
}

// ---- time per frame (not a gate) -------------------------------------------------------------------------
if (doTime) {
  const timeIt = (label, setup, frames) => {
    const X = fresh(); setup(X);
    for (let i = 0; i < 50; i++) X.ld_frame(1);
    const reps = 5, per = [];
    for (let r = 0; r < reps; r++) {
      const t0 = performance.now();
      for (let i = 0; i < frames; i++) X.ld_frame(1);
      per.push((performance.now() - t0) / frames);
    }
    per.sort((a, b) => a - b);
    console.log(`T ${label}: ${(per[2] * 1000).toFixed(2)} us a frame with its marks (median of ${reps} x ${frames} frames; min ${(per[0] * 1000).toFixed(2)})`);
  };
  timeIt('WALK hop 3, period 3, n 600, start 2', (X) => X.ld_walk_init(3, 3, 0, 600, 1, 2, 0.8), 2000);
  timeIt('WALK hop 3, period 3, n 600, start 3 (spread form)', (X) => X.ld_walk_init(3, 3, 0, 600, 1, 3, 0.8), 2000);
  timeIt('MEET kept, own turns', (X) => { X.ld_meet_init(0.6, 0, 0.8, 0.8, 0, 0.6); X.ld_meet_set(c2, s2, Math.cos(0.1), Math.sin(0.1), Math.cos(0.2), Math.sin(0.2), 0, 1); }, 200000);
}

const ok = results.every((x) => x);
console.log(ok ? `LADDER: all ${results.length} gates GREEN` : `LADDER: ${results.filter((x) => !x).length} of ${results.length} gates RED`);
process.exit(ok ? 0 : 1);
