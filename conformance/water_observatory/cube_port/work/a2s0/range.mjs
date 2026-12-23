import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); const lo = 0x1E60000, hi = 0x1E90000; let p = 8;
const u = () => { let r = 0n, s = 0n, x; do { x = b[p++]; r |= BigInt(x & 0x7f) << s; s += 7n; } while (x & 0x80); return Number(r); };
const sl = () => { let r = 0n, s = 0n, x; do { x = b[p++]; r |= BigInt(x & 0x7f) << s; s += 7n; } while (x & 0x80); if (x & 0x40) r -= 1n << s; return Number(r); };
let segs = 0;
while (p < b.length) { const id = b[p++]; const len = u(); const end = p + len;
  if (id === 11) { const cnt = u(); for (let i = 0; i < cnt; i++) { const fl = u(); if (fl !== 0) throw new Error('flags');
      if (b[p++] !== 0x41) throw new Error('expr'); const off = sl() >>> 0; p++; const sz = u(); p += sz;
      if (off < hi && off + sz > lo) segs++; } }
  p = end; }
const t = fs.readFileSync(process.argv[3], 'utf8'); let c = 0;
for (const m of t.matchAll(/i32\.const (-?\d+)/g)) { const v = Number(m[1]) >>> 0; if (v >= lo && v < hi) c++; }
console.log('data segments overlapping [0x1E60000,0x1E90000):', segs, '; i32.const in range:', c);
