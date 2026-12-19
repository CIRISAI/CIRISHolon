// Lane L's tier gates (engine/kernel/SPEC_OPENL.md section 6). Every walk and read is the kernel's; the referee is
// holon-kernel-ref's openl_ref, run on the same requests and the same start bytes.
// usage: node gate_openl.mjs <stage> <out dir with the .wasm> <referee> <planted referee> <scratch dir>
//   stages: fork bit walk open refuse
// exit 0: green with the plant convicted; 1: red or the plant not convicted; 2: a refusal of the host
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const [stage, odir, REF, REFP, SCR] = process.argv.slice(2);
const OL = 0x20D0000, HR = 0x1FC0000, EPS = 2 ** -52;
const FRAME = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]];
const NREAD = [1 / Math.SQRT2, 0, 1 / Math.SQRT2];
const BLOCKS = [[0, 0, 0], [Math.PI / 4, 0, 0], [Math.PI / 2, 0, Math.PI / 2]];
const say = (s) => console.log(s);
const MODS = {};
const fresh = (name) => new WebAssembly.Instance((MODS[name] ||= new WebAssembly.Module(readFileSync(join(odir, name + '.wasm')))), {}).exports;
const hex = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0).toString(16).padStart(16, '0'); };
const sha = (b) => createHash('sha256').update(b).digest('hex');
let red = false;
const judge = (name, green, plant) => { say(`${name} ${green ? 'GREEN' : 'RED'}; plant ${plant ? 'CONVICTED' : 'NOT CONVICTED'}`); if (!green || !plant) red = true; };
mkdirSync(SCR, { recursive: true });

// ---- lane L on a fresh instance: a request list run on the kernel; returns per-request returns and dumps' bytes
function runKernel(reqs, name = 'lanel') {
  const K = fresh(name); const dv = new DataView(K.memory.buffer); const log = []; const dumps = []; let subs = [];
  for (const r of reqs) {
    let ret = 1;
    if (r[0] === 'sub') subs.push([r[1], r[2]]);
    else if (r[0] === 'line') {
      subs.forEach(([a, s], i) => { dv.setFloat64(OL + 0x100 + 16 * i, a, true); dv.setFloat64(OL + 0x108 + 16 * i, s, true); });
      ret = K.ol_line(subs.length, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9]); subs = [];
    } else if (r[0] === 'vec') { const v = r[1]; const n = dv.getInt32(OL + 16, true); if (v.length !== 2 * n) throw new Error('vec length'); v.forEach((x, i) => dv.setFloat64(OL + 0x4000 + 8 * i, x, true)); }
    else if (r[0] === 'pure') ret = K.ol_pure();
    else if (r[0] === 'walk') ret = K.ol_walk();
    else if (r[0] === 'read') ret = K.ol_read(r[1], r[2]);
    else if (r[0] === 'dump') { const n = dv.getInt32(OL + 16, true); dumps.push(Buffer.from(new Uint8Array(K.memory.buffer, OL + 0x10000, 16 * n * n))); }
    log.push(`${r[0]} ${ret} ${K.ol_refusals()}`);
  }
  return { log, dumps, K };
}
// the same list through a referee binary
function runRef(reqs, bin, tag) {
  const lines = []; const files = []; let vi = 0;
  for (const r of reqs) {
    if (r[0] === 'sub') lines.push(`sub ${hex(r[1])} ${hex(r[2])}`);
    else if (r[0] === 'line') lines.push(`line ${r[1]} ${r[2]} ${r[3]} ${r.slice(4).map(hex).join(' ')}`);
    else if (r[0] === 'vec') { const f = join(SCR, `${tag}_vec${vi++}.bin`); const b = Buffer.alloc(8 * r[1].length); r[1].forEach((x, i) => b.writeDoubleLE(x, 8 * i)); writeFileSync(f, b); lines.push(`vec ${f}`); }
    else if (r[0] === 'read') lines.push(`read ${r[1]} ${hex(r[2])}`);
    else if (r[0] === 'dump') { const f = join(SCR, `${tag}_dump${files.length}.bin`); files.push(f); lines.push(`dump ${f}`); }
    else lines.push(r[0]);
  }
  const rf = join(SCR, `${tag}.req`); writeFileSync(rf, lines.join('\n') + '\n');
  const log = execFileSync(bin, [rf], { maxBuffer: 1 << 26 }).toString().trim().split('\n');
  return { log, dumps: files.map((f) => readFileSync(f)) };
}
const frameSubs = (subs = FRAME) => subs.map(([a, s]) => ['sub', a, s]);

// the fork's B_m (lane R's block, plane across the middle axis) at L
function bq(name, l, k, a = [0, 1, 0]) {
  const K = fresh(name); const dv = new DataView(K.memory.buffer);
  FRAME.forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x108 + 16 * i, sz, true); });
  if (K.sxr_subs(FRAME.length) !== 1) throw new Error('sxr_subs');
  if (K.sxr_blockm(l, k[0], k[1], k[2], 0, NREAD[0], NREAD[1], NREAD[2], a[0], a[1], a[2]) !== 1) throw new Error('sxr_blockm');
  const out = []; for (let m = 0; m < 2 * l; m++) { const r = []; for (let j = 0; j < 8; j++) r.push(dv.getFloat64(HR + 0x1000 + 64 * m + 8 * j, true)); out.push(r); }
  return out;
}
// a momentum start |m> (x) u written in position on a ring of np = 2L half-cells: psi(x, s) = f^(1/2) e^(i q_m x / 2) u_s
function planeWave(l, m, u) {
  const np = 2 * l, sf = Math.sqrt(1 / np), v = new Array(4 * np).fill(0);
  for (let x = 0; x < np; x++) { const th = (Math.PI * ((m * x) % np)) / l; const c = Math.cos(th) * sf, s = Math.sin(th) * sf;
    for (let t = 0; t < 2; t++) { v[2 * (2 * x + t)] = c * u[t][0] - s * u[t][1]; v[2 * (2 * x + t) + 1] = c * u[t][1] + s * u[t][0]; } }
  return v;
}
function bodies(path) {
  const b = readFileSync(path); let p = 8;
  const leb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  while (p < b.length) { const id = b[p++], size = leb(), end = p + size;
    if (id === 10) { const n = leb(); const out = []; for (let i = 0; i < n; i++) { const sz = leb(); out.push(b.subarray(p, p + sz).toString('hex')); p += sz; } return out; }
    p = end; }
  throw new Error('no code section');
}
const eqArr = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]) || x === b[i]);

if (stage === 'fork') {
  const bf = bodies(join(odir, 'fork.wasm')), bl = bodies(join(odir, 'lanel.wasm')), bp = bodies(join(odir, 'plant_lanel.wasm'));
  const same = bf.every((x, i) => x === bl[i]) && bl.length > bf.length;
  const psame = bf.every((x, i) => x === bp[i]);
  let blocksOk = true, pdiff = false;
  for (const k of BLOCKS) {
    const f = bq('fork', 16, k).flat(), l = bq('lanel', 16, k).flat(), p = bq('plant_lanel', 16, k).flat();
    const ok = f.every((x, i) => Object.is(x, l[i])), pd = !f.every((x, i) => Object.is(x, p[i]));
    say(`  block (${k.map((x) => x.toFixed(4)).join(', ')}) L 16: lane L ${ok ? 'bit-equal' : 'DIFFERS'} to the fork; plant ${pd ? 'differs' : 'equal'}`);
    blocksOk = blocksOk && ok; pdiff = pdiff || pd;
  }
  say(`  function bodies: fork ${bf.length}, lane L ${bl.length}; the fork's ${same ? 'byte-equal at their indices' : 'DIFFER'}; plant ${psame ? 'equal' : 'differs'}`);
  judge('OL-FORK', same && blocksOk, !psame && pdiff);
} else if (stage === 'bit') {
  const lists = [];
  // 1. ring np = 32, third orbit's block, plane-wave start at m = 2, 16 frames, read each frame at h = 2/512 and at ln 2
  const B = bq('fork', 16, BLOCKS[1]);
  const w = B[2]; const u = (() => { const z = -w[1], y = w[4], x = -w[5]; const s = Math.hypot(x, y, z); const nh = [x / s, y / s, z / s]; const nn = Math.hypot(1 + nh[2], nh[0], nh[1]); return [[(1 + nh[2]) / nn, 0], [nh[0] / nn, nh[1] / nn]]; })();
  for (const h of [2 / 512, Math.LN2]) {
    const r = [...frameSubs(), ['line', 32, 1, 1, ...BLOCKS[1], ...NREAD], ['vec', planeWave(16, 2, u)], ['pure']];
    for (let t = 0; t < 16; t++) { r.push(['read', 2 * t, h], ['walk']); if (t === 0 || t === 7) r.push(['dump']); }
    r.push(['dump']); lists.push([`ring32 h ${h.toFixed(6)}`, r]);
  }
  // 2. open np = 128, a packet start (Gaussian envelope, carrier pi/4), 24 frames at ln 2, the plane from site 20
  const gauss = (np, xc, q, sw) => { const v = new Array(4 * np).fill(0); let nn = 0;
    for (let x = 0; x < np; x++) { const g = Math.exp(-(((x / 2 - xc) / sw) ** 2) / 2); const th = q * x / 2; v[4 * x] = g * Math.cos(th); v[4 * x + 1] = g * Math.sin(th); v[4 * x + 2] = 0.3 * g * Math.sin(th); v[4 * x + 3] = -0.3 * g * Math.cos(th); }
    for (const z of v) nn += z * z; return v.map((z) => z / Math.sqrt(nn)); };
  { const r = [...frameSubs(), ['line', 128, 0, 1, ...BLOCKS[1], ...NREAD], ['vec', gauss(128, 24, Math.PI / 4, 2)], ['pure']];
    for (let t = 0; t < 24; t++) { r.push(['read', 20 + 2 * t, Math.LN2], ['walk']); if (t === 11) r.push(['dump']); }
    r.push(['dump']); lists.push(['open128 h ln2', r]); }
  // 3. open np = 640, 3 frames at 2/512, the plane from site 240
  { const r = [...frameSubs(), ['line', 640, 0, 1, ...BLOCKS[2], ...NREAD], ['vec', gauss(640, 136, Math.PI / 8, 2)], ['pure']];
    for (let t = 0; t < 3; t++) r.push(['read', 240 + 2 * t, 2 / 512], ['walk']);
    r.push(['dump']); lists.push(['open640 h 2/512', r]); }
  let green = true, plant = false;
  lists.forEach(([name, r], i) => {
    const k = runKernel(r), f = runRef(r, REF, `bit${i}`), p = runRef(r, REFP, `bitp${i}`);
    const logs = k.log.join('|') === f.log.join('|');
    const eq = k.dumps.length === f.dumps.length && k.dumps.every((d, j) => sha(d) === sha(f.dumps[j]));
    const pd = !(k.dumps.every((d, j) => sha(d) === sha(p.dumps[j])));
    say(`  ${name}: ${k.dumps.length} dumps ${eq ? 'byte-equal' : 'DIFFER'} (last ${sha(k.dumps[k.dumps.length - 1]).slice(0, 16)}); returns and refusals ${logs ? 'equal' : 'DIFFER'}; plant ${pd ? 'differs' : 'equal'}`);
    green = green && eq && logs; plant = plant || pd;
  });
  judge('OL-BIT', green, plant);
} else if (stage === 'walk') {
  const l = 16, np = 32, n = 64, bar = 8 * n * EPS;
  let worst = 0, pworst = 0;
  for (const k of BLOCKS) {
    const B = bq('fork', l, k);
    for (let m = 0; m < 2 * l; m++) for (const u of [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]) {
      const r = [...frameSubs(), ['line', np, 1, 1, ...k, ...NREAD], ['vec', planeWave(l, m, u)], ['pure'], ['walk'], ['dump']];
      const { dumps } = runKernel(r); const rho = new Float64Array(dumps[0].buffer, dumps[0].byteOffset, 2 * n * n);
      const ref = (Bm) => { const b = Bm; const bu = [[b[0] * u[0][0] - b[1] * u[0][1] + b[2] * u[1][0] - b[3] * u[1][1], b[0] * u[0][1] + b[1] * u[0][0] + b[2] * u[1][1] + b[3] * u[1][0]],
        [b[4] * u[0][0] - b[5] * u[0][1] + b[6] * u[1][0] - b[7] * u[1][1], b[4] * u[0][1] + b[5] * u[0][0] + b[6] * u[1][1] + b[7] * u[1][0]]];
        return planeWave(l, m, bu); };
      const dev = (v) => { let d = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const re = v[2 * i] * v[2 * j] + v[2 * i + 1] * v[2 * j + 1], im = v[2 * i + 1] * v[2 * j] - v[2 * i] * v[2 * j + 1];
        d = Math.max(d, Math.abs(rho[2 * (i * n + j)] - re), Math.abs(rho[2 * (i * n + j) + 1] - im)); } return d; };
      worst = Math.max(worst, dev(ref(B[m])));
      pworst = Math.max(pworst, dev(ref(B[(2 * l - m) % (2 * l)])));
    }
  }
  say(`  192 starts (3 blocks x 32 momenta x 2 spins), one frame: largest entry deviation ${worst.toExponential(3)} (bar 8 n eps = ${bar.toExponential(3)}); plant (P+ and P- exchanged: B at -q_m) ${pworst.toExponential(3)}`);
  judge('OL-WALK', worst <= bar, pworst > bar);
} else if (stage === 'open') {
  const np = 128, n = 256;
  const v = new Array(2 * n).fill(0); let nn = 0;
  for (let x = 0; x < np; x++) { const g = Math.exp(-(((x / 2 - 24) / 2) ** 2) / 2); v[4 * x] = g; v[4 * x + 3] = -g; } // spin (1, -i)/sqrt2: sigma_y = -1
  for (const z of v) nn += z * z; const v0 = v.map((z) => z / Math.sqrt(nn));
  const trace = (d) => { const r = new Float64Array(d.buffer, d.byteOffset, 2 * n * n); let t = 0; for (let i = 0; i < n; i++) t += r[2 * (i * n + i)]; return t; };
  const go = (ring) => { const r = [...frameSubs(), ['line', np, ring, 1, 0, 0, 0, ...NREAD], ['vec', v0], ['pure']]; for (let t = 0; t < 64; t++) r.push(['walk']); r.push(['dump']); return trace(runKernel(r).dumps[0]); };
  const tOpen = go(0), tRing = go(1);
  say(`  first orbit's member against the read, 24 cells from the left end, 64 frames at h = 0: open Tr ${tOpen.toExponential(3)} (bar 1e-20); ring |Tr - 1| ${Math.abs(tRing - 1).toExponential(3)} (bar n eps t = ${(n * EPS * 64).toExponential(3)})`);
  judge('OL-OPEN', tOpen <= 1e-20 && Math.abs(tRing - 1) <= n * EPS * 64, tRing > 1e-20);
} else if (stage === 'refuse') {
  const base = [...frameSubs(), ['line', 32, 0, 1, 0, 0, 0, ...NREAD]];
  const cases = [
    ['np odd', [...frameSubs(), ['line', 33, 0, 1, 0, 0, 0, ...NREAD]]],
    ['np 642', [...frameSubs(), ['line', 642, 0, 1, 0, 0, 0, ...NREAD]]],
    ['axis 3', [...frameSubs(), ['line', 32, 0, 3, 0, 0, 0, ...NREAD]]],
    ['size 1.5', [['sub', 0, 1], ['sub', 1, 1.5], ['line', 32, 0, 1, 0, 0, 0, ...NREAD]]],
    ['walk before a state', [...base, ['walk']]],
    ['h = -1', [...base, ['vec', new Array(128).fill(0)], ['pure'], ['read', 0, -1]]],
    ['sigma2 = np, open', [...base, ['vec', new Array(128).fill(0)], ['pure'], ['read', 32, 0.1]]],
  ];
  const expect = cases.map(() => 1);
  const pexpect = expect.slice(); pexpect[6] = 0; // the plant: the open line's sigma2 check removed from the expectation
  const got = cases.map(([name, r]) => { const { log } = runKernel(r); const last = log[log.length - 1].split(' '); const rf = runRef(r, REF, `ref_${name.replace(/\W/g, '')}`).log;
    say(`  ${name}: kernel ${log[log.length - 1]}; referee ${rf[rf.length - 1]}`); return { cnt: +last[2], ret: +last[1], same: log.join('|') === rf.join('|') }; });
  const green = got.every((g, i) => g.ret === 0 && g.cnt === expect[i] && g.same);
  const plant = !got.every((g, i) => g.cnt === pexpect[i]);
  judge('OL-REFUSE', green, plant);
} else { say('unknown stage'); process.exit(2); }
process.exit(red ? 1 : 0);
