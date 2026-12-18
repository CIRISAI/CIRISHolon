// SPEC_S1X amendment 9, XW6 (the device's bits, lane D-W): for each pinned run the device unit sxdw equals the kernel (which XW1
// holds to the referee), at the launch shapes of section 7 (blocks 64, 256, 1024; grids 1, 127, the largest; 1, 2 and 5 launches;
// the last shape twice): every A_f's digest against pinsdw.json; the first 2^20 sites of A_F against the kernel's buffer; the mom
// records (b = 10 over A_F, b = 7 over a stretch of A_F, b = 3 over A_(F-1)) block by block against the kernel's sxdw_mom on each
// block, and the b = 10 and b = 3 block trees combined by sxc_pairsum against the pinned moments; zero guard flags. The doubling
// history's moments stay out (section 7, XW1). t = 2 is refused on the device (section 4).
// usage: node xw6dw.mjs prep|dev|cmp <sxdw binary> <workdir> [--runs a,b] [--shapes n]      exit 0 green, 1 red
//   prep (outside the device lock): the kernel's expectations and every spec; dev (inside it, through gpu_run.sh): only the device
//   binary on every spec and shape; cmp (outside it): the comparisons.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const K0 = join(here, '..');
const argv = process.argv.slice(2);
const [mode, dev, work] = argv;
const only = argv.includes('--runs') ? new Set(argv[argv.indexOf('--runs') + 1].split(',')) : null;
let SHAPES = [[64, 1, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [64, 0, 5], [1024, 0, 1]];
if (argv.includes('--shapes')) SHAPES = SHAPES.slice(0, +argv[argv.indexOf('--shapes') + 1]);
const pins = JSON.parse(readFileSync(join(K0, 'pinsdw.json'), 'utf8'));
const runs = pins.runs.filter((r) => (!only || only.has(r.name)) && r.t !== 2);
const say = (s) => console.log(s);
const shapeDir = (run, si) => join(work, `${run.name}_${si}`);

if (mode === 'dev') {
  for (const run of runs) SHAPES.forEach(([blk, grid, launches], si) => {
    const wd = shapeDir(run, si);
    rmSync(join(wd, 'digests.txt'), { force: true });
    execFileSync(dev, ['run', join(work, `${run.name}.spec`), wd, String(blk), String(grid), String(launches)], { stdio: 'inherit' });
  });
  say('XW6 device runs done');
  process.exit(0);
}

const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(K0, 'kernel.wasm'))), {}).exports;
K.sxc_init();
const HEADDW = 0x6F90000, OUTM = HEADDW + 0xC0, BUF = [0x6F94000, 0xECA4000], PAIR = 0x38E0000 + 0x4000;
const hx = (b) => BigInt(b).toString(16).padStart(16, '0');
const big = (s) => BigInt('0x' + s);
const fOf = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, big(s), true); return d.getFloat64(0, true); };
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const words = (a, n) => { const dv = new DataView(K.memory.buffer); return Array.from({ length: n }, (_, j) => dv.getBigUint64(a + 8 * j, true)); };
const pairsum = (vals) => { const dv = new DataView(K.memory.buffer); vals.forEach((w, i) => dv.setBigUint64(PAIR + 8 * i, w, true)); return bitsOf(K.sxc_pairsum(vals.length)); };
const bad = [];
for (const run of pins.runs) {
  if (only && !only.has(run.name)) continue;
  if (run.t === 2) { say(`XW6 ${run.name}: t = 2 is refused on the device (section 4); not run`); continue; }
  const F = run.fmax;
  const m8 = [...run.mults, ...Array(8).fill(1)].slice(0, 8);
  const side = (f) => 2 * (run.mults.slice(0, f).reduce((a, b) => a + b, 0) + run.pad) + 1;
  const cnt = (f) => side(f) ** 3;
  const n = cnt(F), top = Math.min(n, 1 << 20);
  const pm = (f) => run.builds.find((b) => b.f === f && b.mom)?.mom;
  const recs = [];
  if (pm(F)) {
    recs.push([F, 10, 0, n, pm(F), pm(F).out]);
    recs.push([F, 7, 123, Math.min(5000, n - 123), pm(F), null]);
    if (F >= 2 && pm(F - 1)) recs.push([F - 1, 3, 0, cnt(F - 1), pm(F - 1), pm(F - 1).out]);
  }
  const exp = join(work, `${run.name}.expect.json`);
  if (mode === 'prep') {
    K.sxdw_init(); K.sxdw_table(run.t); K.sxdw_r0(run.r0); K.sxdw_pad(run.pad);
    m8.forEach((m, i) => K.sxdw_mult(i + 1, m));
    if (K.sxdw_build(F) !== 1) { bad.push(`${run.name}: the kernel refused the build`); continue; }
    writeFileSync(join(work, `${run.name}.top.bin`), Buffer.from(new Uint8Array(K.memory.buffer, BUF[(F - 1) % 2], 64 * top)));
    const kb = recs.map(([f, b, lo, nn, p]) => {
      const out = [];
      for (let s0 = lo; s0 < lo + nn; s0 += 1 << b) {
        const c = Math.min(1 << b, lo + nn - s0);
        if (K.sxdw_mom(f, s0, c, fOf(p.ydiv), fOf(p.l), p.reach) !== 1) throw new Error(`kernel refused mom ${f} ${s0}`);
        out.push(words(OUTM, 6).map(hx));
      }
      return out;
    });
    writeFileSync(exp, JSON.stringify(kb));
    writeFileSync(join(work, `${run.name}.spec`), `${run.t} ${run.r0} ${run.pad} ${F} ${m8.join(' ')}\n` +
      recs.map(([f, b, lo, nn, p]) => `mom ${f} ${b} ${lo} ${nn} ${p.ydiv} ${p.l} ${p.reach}\n`).join(''));
    SHAPES.forEach((_, si) => mkdirSync(shapeDir(run, si), { recursive: true }));
    say(`XW6 prep ${run.name}: F ${F}, ${top} sites, ${recs.length} mom records (${kb.map((x) => x.length).join(', ')} blocks)`);
    continue;
  }
  // cmp
  const kb = JSON.parse(readFileSync(exp, 'utf8')).map((r) => r.map((t) => t.map(big)));
  const kbuf = readFileSync(join(work, `${run.name}.top.bin`));
  const red = [];
  SHAPES.forEach(([blk, grid, launches], si) => {
    const tag = `shape ${blk}x${grid === 0 ? 'max' : grid}/${launches}${si === SHAPES.length - 1 ? ' (again)' : ''}`;
    const wd = shapeDir(run, si);
    if (!existsSync(join(wd, 'digests.txt'))) { red.push(`${tag}: no device output`); return; }
    const dg = readFileSync(join(wd, 'digests.txt'), 'utf8').trim().split('\n').map((x) => x.split(' '));
    for (const b of run.builds) {
      const d = dg.find((x) => +x[0] === b.f);
      if (!d || d[1] !== b.digest) red.push(`${tag}: A_${b.f} digest ${d ? d[1] : 'missing'} want ${b.digest}`);
    }
    if (Buffer.compare(readFileSync(join(wd, 'top.bin')), kbuf) !== 0) red.push(`${tag}: the first ${top} sites of A_${F} differ`);
    recs.forEach(([f, b, , , , pin], ri) => {
      const mb = readFileSync(join(wd, `mom_${ri}.bin`));
      const M = new BigUint64Array(mb.buffer.slice(mb.byteOffset, mb.byteOffset + mb.length));
      let md = 0, mf = 0;
      if (M.length !== 7 * kb[ri].length) red.push(`${tag}: mom ${ri}: ${M.length / 7} blocks, want ${kb[ri].length}`);
      kb[ri].forEach((t, i) => { for (let j = 0; j < 6; j++) if (M[7 * i + j] !== t[j]) { md++; break; } if (M[7 * i + 6] !== 0n) mf++; });
      if (md || mf) red.push(`${tag}: mom ${ri} (f ${f}, b ${b}): ${md} of ${kb[ri].length} block trees differ, ${mf} flagged`);
      if (pin) {
        const got = Array.from({ length: 6 }, (_, j) => pairsum(kb[ri].map((_, i) => M[7 * i + j])));
        if (got.join() !== pin.map(big).join()) red.push(`${tag}: mom ${ri} (f ${f}, b ${b}) by pairsum ${got.map(hx).join(',')} want the pin ${pin.join(',')}`);
      }
    });
    const fl = readFileSync(join(wd, 'flags.txt'), 'utf8').trim();
    if (fl !== 'step guard flags 0') red.push(`${tag}: ${fl}`);
  });
  say(`XW6 ${run.name}: F ${F}, ${run.builds.length} digests, ${top} sites, ${recs.length} mom records (${kb.map((x) => x.length).join(', ')} blocks), ${SHAPES.length} launch shapes: ${red.length ? 'RED' : 'equal'}`);
  for (const r of red.slice(0, 12)) say(`  red row: ${run.name}: ${r}`);
  if (red.length) bad.push(run.name);
}
if (mode === 'prep') { say(bad.length ? `XW6 prep RED: ${bad.join('; ')}` : 'XW6 prep done'); process.exit(bad.length ? 1 : 0); }
say(bad.length ? `XW6 RED: ${bad.join('; ')}` : 'XW6 GREEN');
process.exit(bad.length ? 1 : 0);
