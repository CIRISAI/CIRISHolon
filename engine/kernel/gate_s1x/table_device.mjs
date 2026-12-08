// SPEC_S1X XG3(1) on the device: every record of the converged table (the kernel's answers to the moved host) run again on the device
// lane, compared bit for bit with the kernel's outputs (NaN by class). Equal bits mean the host prints the same lines from the device.
// usage: node gate_s1x/table_device.mjs <table> <device_dir>
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
const [table, devDir] = process.argv.slice(2).map((p) => resolve(p));
const groups = new Map();
for (const l of readFileSync(table, 'utf8').split('\n')) {
  if (!l) continue;
  const [h, lams, outs] = l.split('|').map((s) => s.trim());
  if (!groups.has(lams)) groups.set(lams, []);
  const hh = h.split(/\s+/);
  const o = outs.split(/\s+/).map((x) => BigInt('0x' + x));
  while (o.length < 48) o.push(0n);
  groups.get(lams).push({ f: Number(hh[0]), inp: hh.slice(1).map((x) => BigInt('0x' + x)), o });
}
const isNaNb = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
let n = 0, bad = 0, first = null;
const inPath = join(devDir, 'table_in.bin'), outPath = join(devDir, 'table_out.bin');
for (const [key, recs] of groups) {
  const lams = key === '' ? [] : key.split(/\s+/).map((x) => BigInt('0x' + x));
  const buf = Buffer.alloc(16 + 8 * 4096 + 8 * 17 * recs.length);
  buf.writeBigInt64LE(BigInt(recs.length), 0); buf.writeBigInt64LE(BigInt(lams.length), 8);
  lams.forEach((b, i) => buf.writeBigUInt64LE(b, 16 + 8 * i));
  let p = 16 + 8 * 4096;
  for (const r of recs) { buf.writeDoubleLE(r.f, p); p += 8; for (let q = 0; q < 16; q++) { buf.writeBigUInt64LE(r.inp[q], p); p += 8; } }
  writeFileSync(inPath, buf);
  execFileSync(join(devDir, 'sxm'), [inPath, outPath, '128', '0', '1', '1']);
  const raw = readFileSync(outPath);
  recs.forEach((r, i) => {
    n++;
    for (let q = 0; q < 48; q++) {
      const d = raw.readBigUInt64LE(8 * (48 * i + q));
      if (d !== r.o[q] && !(isNaNb(d) && isNaNb(r.o[q]))) { bad++; if (!first) first = `fn ${r.f} O${q} kernel ${r.o[q].toString(16)} device ${d.toString(16)}`; break; }
    }
  });
}
rmSync(inPath); rmSync(outPath);
console.log(`XG3(1) device: ${n} table records in ${groups.size} LAMS groups run on the device; ${bad} differ from the kernel${first ? ' (first: ' + first + ')' : ''} -> ${bad ? 'RED' : 'GREEN'}`);
process.exit(bad ? 1 : 0);
