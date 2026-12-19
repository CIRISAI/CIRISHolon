// SPEC_TS TSG7 (amendment 1): every pin of section 7 from the device equals the kernel's, bit for bit, at three launch shapes, split
// over 1, 2 and 5 launches, twice. The kernel replays each script (as gatets.mjs does, and its records are checked against
// pinsts.json again here); before each walk export call the host takes the kernel's header, OUT records and table set (len = the
// header's m, at least 1; len + 15 entries of OM, SV, H, as the kernel's memory holds them) into a walk record; the device runs that
// one call from that state. Table sets are distinct per table state; each set's sha256 is printed, and every record names its set.
// usage: node gate_ts/tsg7.mjs <tables_dir> <tsd binary> <work_dir> [--shapes 64:0,256:127,1024:0] [--splits 1,2,5] [--twice 1]
//        [--scripts sector,net,sixteen,words,refuse] [--write-only]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTable } from '../tshost.mjs';
const here = dirname(fileURLToPath(import.meta.url)); const kdir = join(here, '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const [tdir, tsd, work] = argv;
mkdirSync(work, { recursive: true });
const shapes = opt('--shapes', '64:0,256:127,1024:0').split(',').map((s) => s.split(':').map(Number));
const splits = opt('--splits', '1,2,5').split(',').map(Number);
const twice = Number(opt('--twice', '2'));
const names = opt('--scripts', 'sector,net,sixteen,words,refuse').split(',');
const pins = JSON.parse(readFileSync(join(kdir, 'pinsts.json'), 'utf8'));
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(opt('--wasm', join(kdir, 'kernel.wasm')))), {}).exports;
const SLOT = K.ts_base(0), OM = K.ts_base(1), SV = K.ts_base(2), H = K.ts_base(3);
const MAXF = 1 << 20, R = 15, WALK = 336, REC = 272;
const fnv = (words) => { let h = 0xcbf29ce484222325n; for (let b of words) for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } return h; };
const tmp = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true); };
const bitsF64 = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
const tabs = new Map(); const table = (n) => { if (!tabs.has(n)) tabs.set(n, loadTable(join(tdir, n + '.bin'))); return tabs.get(n); };

const sets = []; const setKey = new Map(); let tver = 0;
let walks = []; let want = []; let where = []; let pinsOk = true;
const reuse = argv.includes('--reuse');
if (!reuse) for (const name of names) {
  const lines = readFileSync(join(kdir, 'ts_calls', name + '.calls'), 'utf8').split('\n').filter((l) => l.length);
  const recs = []; let cur = null;
  for (const line of lines) {
    const a = line.split(' '); let ret = 0, i32 = true;
    const isWalk = a[0] === 'S' || a[0] === 'N' || a[0] === 'X' || a[0] === 'D';
    let w = null;
    if (isWalk) {
      const dv = new DataView(K.memory.buffer);
      const m = dv.getInt32(SLOT, true), len = Math.max(1, m);
      const key = tver + ':' + len;
      if (!setKey.has(key)) {
        const e = len + R; const b = Buffer.alloc(24 * e);
        const U = new Uint8Array(K.memory.buffer);
        b.set(U.subarray(OM, OM + 8 * e), 0); b.set(U.subarray(SV, SV + 8 * e), 8 * e); b.set(U.subarray(H, H + 8 * e), 16 * e);
        const sha = createHash('sha256').update(b).digest('hex') + ':' + len;
        let idx = sets.findIndex((x) => x.sha === sha);
        if (idx < 0) { idx = sets.length; sets.push({ len, b, sha }); }
        setKey.set(key, idx);
      }
      const op = { S: 0, N: 1, X: 2, D: 3 }[a[0]];
      w = Buffer.alloc(WALK);
      w.writeInt32LE(setKey.get(key), 0); w.writeInt32LE(op, 4); w.writeInt32LE(+(a[1] || 0), 8); w.writeInt32LE(+(a[2] || 0), 12);
      for (const [o, off] of [[16, 4], [20, 8], [24, 12], [28, 16], [32, 20], [36, 24]]) w.writeInt32LE(dv.getInt32(SLOT + off, true), o);
      for (const [o, off] of [[48, 32], [56, 40], [64, 48], [72, 56]]) w.writeDoubleLE(dv.getFloat64(SLOT + off, true), o);
      for (let i = 0; i < 32; i++) w.writeBigUInt64LE(dv.getBigUint64(SLOT + 0x100 + 8 * i, true), 80 + 8 * i);
    }
    switch (a[0]) {
      case 'I': K.ts_init(); break;
      case 'T': { cur = table(a[1]); const m = cur.m, b = cur.bytes, U = new Uint8Array(K.memory.buffer);
        U.set(b.subarray(0, 8 * m), OM); U.set(b.subarray(8 * m, 16 * m), SV); U.set(b.subarray(16 * m, 24 * m), H); tver++; break; }
      case 'W': new DataView(K.memory.buffer).setFloat64([OM, SV, H][+a[1]] + 8 * +a[2], bitsF64(a[3]), true); tver++; break;
      case 'F': ret = K.ts_frames(+a[1], bitsF64(a[2])); break;
      case 'FO': ret = K.ts_frames(cur.m, cur.decays); break;
      case 'P': ret = K.ts_params(bitsF64(a[1]), bitsF64(a[2]), bitsF64(a[3]), +a[4], +a[5], +a[6]); break;
      case 'S': ret = K.ts_sector(+a[1]); i32 = false; break;
      case 'N': ret = K.ts_net(+a[1], +a[2]); i32 = false; break;
      case 'X': ret = K.ts_sixteen(+a[1], +a[2]); i32 = false; break;
      case 'D': ret = K.ts_word(+a[1]); i32 = false; break;
    }
    const dv = new DataView(K.memory.buffer);
    const r = [i32 ? BigInt(ret >>> 0) : f64bits(ret)];
    for (let i = 0; i < 32; i++) r.push(dv.getBigUint64(SLOT + 0x100 + 8 * i, true));
    r.push(BigInt(K.ts_refusals() >>> 0)); r.push(i32 ? 1n : 0n);
    recs.push(r);
    if (isWalk) { walks.push(w); want.push(r); where.push(`${name} call ${recs.length - 1} (${line})`); }
  }
  const d = fnv(recs.flat()).toString(16).padStart(16, '0');
  console.log(`TSG7 kernel ${name}: ${recs.length} calls, digest ${d} ${d === pins.scripts[name].digest ? 'equals' : 'DIFFERS from'} the pin`);
  if (d !== pins.scripts[name].digest) pinsOk = false;
}
// sets.bin, walks.bin and the kernel's records (want.json) for --reuse inside the device lock
if (!reuse) {
  const parts = [Buffer.alloc(8)]; parts[0].writeUInt32LE(sets.length, 0);
  for (const s of sets) { const h = Buffer.alloc(8); h.writeUInt32LE(s.len, 0); parts.push(h, s.b); }
  writeFileSync(join(work, 'sets.bin'), Buffer.concat(parts));
  writeFileSync(join(work, 'walks.bin'), Buffer.concat(walks));
  sets.forEach((s, i) => console.log(`TSG7 set ${i}: len ${s.len}, sha256 ${s.sha}`));
  console.log(`TSG7 ${walks.length} walk records over ${sets.length} table sets`);
  writeFileSync(join(work, 'want.json'), JSON.stringify({ pinsOk, where, want: want.map((r) => r.map((x) => x.toString(16))) }));
} else {
  const j = JSON.parse(readFileSync(join(work, 'want.json'), 'utf8')); pinsOk = j.pinsOk; where = j.where; want = j.want.map((r) => r.map((x) => BigInt('0x' + x)));
  const wb = readFileSync(join(work, 'walks.bin')); walks = []; for (let i = 0; i < wb.length / WALK; i++) walks.push(wb.subarray(WALK * i, WALK * (i + 1)));
  console.log(`TSG7 reuse: ${walks.length} walk records and the kernel's records from ${work} (pins ${pinsOk ? 'equal' : 'DIFFER'})`);
}
if (argv.includes('--write-only')) process.exit(pinsOk ? 0 : 1);
let bad = pinsOk ? 0 : 1;
for (let rep = 0; rep < twice; rep++) for (const [block, grid] of shapes) for (const L of splits) {
  const outp = join(work, 'out.bin');
  const t0 = Date.now();
  const log = execFileSync(tsd, ['calls', join(work, 'sets.bin'), join(work, 'walks.bin'), outp, String(block), String(grid), String(L)], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const ob = readFileSync(outp);
  let nd = 0, nf = 0, first = '';
  for (let i = 0; i < walks.length; i++) {
    const q = REC * i; const flag = ob.readUInt32LE(q + 268);
    const got = [ob.readBigUInt64LE(q)]; for (let j = 0; j < 32; j++) got.push(ob.readBigUInt64LE(q + 8 + 8 * j)); got.push(BigInt(ob.readUInt32LE(q + 264)));
    const ex = want[i];
    let same = flag === 0; for (let j = 0; j < 34 && same; j++) if (got[j] !== ex[j]) same = false;
    if (flag) nf++;
    if (!same) { nd++; if (!first) { const j = got.findIndex((g, k) => g !== ex[k]); first = `${where[i]} set ${walks[i].readInt32LE(0)}${flag ? ' FLAG' : ''} field ${j}: device ${j >= 0 ? got[j].toString(16) : '-'} kernel ${j >= 0 ? ex[j].toString(16) : '-'}`; } }
  }
  const rb = /read back: .*: equal/.test(log);
  console.log(`TSG7 pass ${rep + 1} shape (block ${block}, grid ${grid || 'largest'}, ${L} launch${L > 1 ? 'es' : ''}): ${nd} of ${walks.length} walks differ, ${nf} flagged${first ? ' (first: ' + first + ')' : ''}; tables ${rb ? 'read back equal' : 'READ BACK DIFFERS'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (nd || !rb) bad++;
}
console.log(bad ? 'TSG7 RED' : 'TSG7 GREEN');
process.exit(bad ? 1 : 0);
