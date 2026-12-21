import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); let p = 8;
const u = () => { let r = 0n, s = 0n, x; do { x = b[p++]; r |= BigInt(x & 0x7f) << s; s += 7n; } while (x & 0x80); return Number(r); };
const sl = () => { let r = 0n, s = 0n, x; do { x = b[p++]; r |= BigInt(x & 0x7f) << s; s += 7n; } while (x & 0x80); if (x & 0x40) r -= 1n << s; return Number(r); };
let maxEnd = 0, n = 0;
while (p < b.length) { const id = b[p++]; const len = u(); const end = p + len;
  if (id === 11) { const cnt = u(); for (let i = 0; i < cnt; i++) { const fl = u(); if (fl !== 0) throw new Error('flags ' + fl);
      if (b[p++] !== 0x41) throw new Error('not i32.const'); const off = sl() >>> 0; if (b[p++] !== 0x0b) throw new Error('no end');
      const sz = u(); p += sz; n++; if (off + sz > maxEnd) maxEnd = off + sz; } }
  p = end; }
console.log('data segments', n, 'highest end 0x' + maxEnd.toString(16).toUpperCase());
