// LJ1 on the GPU-native kernel (SPEC_L2_AMEND3 section 5): every per-direction value of pinsl2j.json the lane computes
// (l2_point under fac, l2_dir's 24 partials and count, l2_vol_dir, l2_cal_dir's 8 values and count) equals the
// kernel-mode referee's pin and the WASM kernel's own value, bit for bit. Each world and rule reaches the device as the
// image the WASM kernel's l2_world and l2_rule2 wrote. (The header, table and refusal pins are the WASM kernel's; the
// device reads the image.) usage: node gatel2j_gpu.mjs [--bin path] [--wasm path] [--tag name]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR, H2, OUT, PART, F, hex, wasmKernel, Images, writeJob, runGpu, f64s, tmpdir, BIN } from './l2gpu_lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const bin = opt('--bin', BIN);
const wasm = opt('--wasm', join(KDIR, 'kernel.wasm'));
const tag = opt('--tag', 'gatel2j');
const pins = JSON.parse(readFileSync(join(KDIR, 'pinsl2j.json'), 'utf8'));
const CAL = H2 + 0x2C0;
let X = await wasmKernel(wasm);
const dv = () => new DataView(X.memory.buffer);
const rd = (addr, k) => { const d = dv(), r = []; for (let i = 0; i < k; i++) r.push(hex(d.getFloat64(addr + 8 * i, true))); return r; };
const images = new Images();
const q = { point: [], dir: [], vol: [], cal: [] };
for (const c of pins.calls) {
  if (c.op === 'init') { X = await wasmKernel(wasm); continue; }
  if (!c.op.startsWith('l2_')) continue;
  const a = c.a.map((v) => (typeof v === 'string' ? F(v) : v));
  const r = X[c.op](...a);
  if (['l2_world', 'l2_level', 'l2_rule', 'l2_rule2', 'l2_ndir', 'l2_nrad'].includes(c.op) || c.s === 'refuse2') continue;
  if (c.op === 'l2_point') q.point.push({ c, a, img: images.add(X), wasm: rd(OUT, 10), want: c.out });
  else if (c.op === 'l2_dir') q.dir.push({ c, a, img: images.add(X), wasm: [...rd(PART, 24), String(r)], want: [...c.out, String(c.ret)] });
  else if (c.op === 'l2_vol_dir') q.vol.push({ c, a, img: images.add(X), wasm: [hex(r)], want: [c.ret] });
  else if (c.op === 'l2_cal_dir') q.cal.push({ c, a, img: images.add(X), wasm: [...rd(CAL, 8), String(r)], want: [...c.out, String(c.ret)] });
  else throw new Error('call ' + c.op);
}
const dir = tmpdir(tag);
const res = {};
let allOk = true;
function check(name, items, mode, enc, nres, decode) {
  const fin = join(dir, `${name}.in`), fout = join(dir, `${name}.out`);
  writeJob(fin, images, items.map(enc));
  const { json, out } = runGpu(mode, fin, fout, [], bin);
  const vals = decode ? decode(out) : f64s(out);
  let eqPin = 0, eqWasm = 0, firstBad = null;
  items.forEach((it, i) => {
    const got = vals.slice(i * nres, (i + 1) * nres);
    const a = JSON.stringify(got) === JSON.stringify(it.want), b = JSON.stringify(got) === JSON.stringify(it.wasm);
    if (a) eqPin++; if (b) eqWasm++;
    if ((!a || !b) && !firstBad) firstBad = { op: it.c.op, s: it.c.s, a: it.c.a, got, pin: it.want, wasm: it.wasm };
  });
  const ok = eqPin === items.length && eqWasm === items.length && json.error_flags === 0;
  allOk &&= ok;
  res[name] = { calls: items.length, equal_to_pin: eqPin, equal_to_wasm: eqWasm, error_flags: json.error_flags, ok };
  console.log(`LJ1-GPU ${name.padEnd(6)} ${ok ? 'PASS' : 'FAIL'}  ${items.length} calls, ${eqPin} bit-equal to the referee's pin, ${eqWasm} to the WASM kernel, error flags ${json.error_flags}`);
  if (firstBad) console.log('  first difference: ' + JSON.stringify(firstBad).slice(0, 700));
}
check('point', q.point, 'point', (it) => [['u32', it.img], ...it.a.map((v) => ['f64', v])], 10);
check('dir', q.dir, 'dirs', (it) => [['u32', it.img], ['i32', it.a[0]]], 25, (out) => {
  const v = [];
  for (let i = 0; i + 200 <= out.length; i += 200) {
    for (let k = 0; k < 24; k++) v.push('0x' + out.readBigUInt64LE(i + 8 * k).toString(16).padStart(16, '0'));
    v.push(String(Number(out.readBigInt64LE(i + 192))));
  }
  return v;
});
check('voldir', q.vol, 'voldir', (it) => [['u32', it.img], ['i32', it.a[0]]], 1);
check('cal', q.cal, 'cal', (it) => [['u32', it.img], ['i32', it.a[0]]], 9, (out) => {
  const v = [];
  for (let i = 0; i + 72 <= out.length; i += 72) {
    for (let k = 0; k < 8; k++) v.push('0x' + out.readBigUInt64LE(i + 8 * k).toString(16).padStart(16, '0'));
    v.push(String(out.readDoubleLE(i + 64)));
  }
  return v;
});
res.images = images.list.length;
writeFileSync(join(dir, 'result.json'), JSON.stringify(res, null, 1));
console.log(`GATE LJ1-GPU (per direction, every lane value of the joint scripts) ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
