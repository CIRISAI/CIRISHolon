// L2G6 bits, the scripts (SPEC_L2_AMEND1 section 5): every value the GPU computes at every call of SPEC_L2 section 8's
// scripts (trig, sigma, point, fold, dir, vol_dir; every world of W; levels 1 to 6) equals the kernel-mode referee's
// pin (pinsl2.json) and the WASM kernel's own value, bit for bit. The dir script runs the production path (kfold,
// kpoint one thread a point, ksum one thread a direction). Each world and rule reaches the device as the image the WASM
// kernel's l2_world and l2_level wrote.
// usage: node gate6_bits.mjs [--bin path] [--wasm path] [--tag name]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR, H2, OUT, PART, F, hex, wasmKernel, Images, writeJob, runGpu, f64s, tmpdir, BIN } from './l2gpu_lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const bin = opt('--bin', BIN);
const tag = opt('--tag', 'gate6');
const X = await wasmKernel(opt('--wasm', join(KDIR, 'kernel.wasm')));
const pins = JSON.parse(readFileSync(join(KDIR, 'pinsl2.json'), 'utf8'));
const dv = () => new DataView(X.memory.buffer);
const rd = (addr, k) => { const d = dv(), r = []; for (let i = 0; i < k; i++) r.push(hex(d.getFloat64(addr + 8 * i, true))); return r; };

const images = new Images();
const q = { trig: [], sigma: [], point: [], fold: [], dir: [], vol: [] };
for (const c of pins.calls) {
  if (c.op === 'list' || c.op === 'rule_eq') continue;
  const a = c.a.map((v) => (typeof v === 'string' ? F(v) : v));
  const r = X[c.op](...a);
  if (c.s === 'refuse' || c.s === 'rule' || c.s === 'list') continue;
  if (c.op === 'l2_world' || c.op === 'l2_level' || c.op === 'l2_rule') continue;
  const wasm = { ret: typeof r === 'number' && c.op !== 'l2_dir' ? hex(r) : r };
  if (c.op === 'l2_asin') q.trig.push({ c, a, wasm: [hex(r)] });
  else if (c.op === 'l2_atan2') q.trig.push({ c, a, wasm: [hex(r)] });
  else if (c.op === 'l2_sigma') q.sigma.push({ c, a, img: images.add(X), wasm: rd(OUT, 8) });
  else if (c.op === 'l2_point') q.point.push({ c, a, img: images.add(X), wasm: rd(OUT, 10) });
  else if (c.op === 'l2_fold_dir') q.fold.push({ c, a, img: images.add(X), wasm: [hex(r)] });
  else if (c.op === 'l2_dir') q.dir.push({ c, a, img: images.add(X), wasm: [...rd(PART, 24), String(r)] });
  else if (c.op === 'l2_vol_dir') q.vol.push({ c, a, img: images.add(X), wasm: [hex(r)] });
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
  let eqPin = 0, eqWasm = 0, n = 0, firstBad = null;
  items.forEach((it, i) => {
    const got = vals.slice(i * nres, (i + 1) * nres);
    const pin = 'out' in it.c ? [...it.c.out, ...('ret' in it.c && it.c.op === 'l2_dir' ? [String(it.c.ret)] : [])] : [it.c.ret];
    const want = pin.slice(0, nres);
    n++;
    const a = JSON.stringify(got) === JSON.stringify(want), b = JSON.stringify(got) === JSON.stringify(it.wasm.slice(0, nres));
    if (a) eqPin++; if (b) eqWasm++;
    if ((!a || !b) && !firstBad) firstBad = { i, op: it.c.op, a: it.c.a, got, pin: want, wasm: it.wasm.slice(0, nres) };
  });
  const ok = eqPin === n && eqWasm === n && json.error_flags === 0;
  allOk &&= ok;
  res[name] = { calls: n, equal_to_pin: eqPin, equal_to_wasm: eqWasm, error_flags: json.error_flags, ok };
  console.log(`L2G6 ${name.padEnd(6)} ${ok ? 'PASS' : 'FAIL'}  ${n} calls, ${eqPin} bit-equal to the referee's pin, ${eqWasm} to the WASM kernel, error flags ${json.error_flags}`);
  if (firstBad) console.log('  first difference: ' + JSON.stringify(firstBad).slice(0, 600));
  return vals;
}
check('trig', q.trig, 'trig', (it) => [['u32', it.c.op === 'l2_asin' ? 0 : 1], ['f64', it.a[0]], ['f64', it.a[1] ?? 0]], 1);
check('sigma', q.sigma, 'sigma', (it) => [['u32', it.img], ...it.a.map((v) => ['f64', v])], 8);
check('point', q.point, 'point', (it) => [['u32', it.img], ...it.a.map((v) => ['f64', v])], 10);
check('fold', q.fold, 'fold', (it) => [['u32', it.img], ['i32', it.a[0]]], 1);
const dvals = check('dir', q.dir, 'dirs', (it) => [['u32', it.img], ['i32', it.a[0]]], 25, (out) => {
  const v = [];
  for (let i = 0; i + 200 <= out.length; i += 200) {
    for (let k = 0; k < 24; k++) v.push('0x' + out.readBigUInt64LE(i + 8 * k).toString(16).padStart(16, '0'));
    v.push(String(Number(out.readBigInt64LE(i + 192))));
  }
  return v;
});
check('voldir', q.vol, 'voldir', (it) => [['u32', it.img], ['i32', it.a[0]]], 1);
// vol_dir equals the production path's tot_3 at the same direction, bit for bit
let volEq = 0;
const tot3 = new Map(q.dir.map((it, i) => [it.img + ':' + it.a[0], dvals[i * 25 + 3]]));
q.vol.forEach((it) => { if (it.c.ret === tot3.get(it.img + ':' + it.a[0])) volEq++; });
const vok = volEq === q.vol.length;
allOk &&= vok;
console.log(`L2G6 vol=tot3 ${vok ? 'PASS' : 'FAIL'}  ${volEq} of ${q.vol.length} directions: l2_vol_dir equals the GPU's tot_3`);
res.vol_eq_tot3 = { equal: volEq, of: q.vol.length };
res.images = images.list.length;
writeFileSync(join(dir, 'result.json'), JSON.stringify(res, null, 1));
console.log(`GATE L2G6 (scripts) ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
