// ledger.mjs: section 10 statement 4 says "what was there is what is kept plus what is dropped, on bits".
// The contract defines D = fl(W - sq(a)). Count records where fl(sq(a) + D) != W (the statement read as a sum),
// and where D != fl(W - sq(a)) (the definition, G-RD6(a)).
import { readFileSync } from 'node:fs';
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomState(L, seed) { const g = mulberry(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; let s = 0; for (let i = 0; i < f.length; i++) s = s + f[i] * f[i]; const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] = f[i] * c; return f; }
let recs = 0, sumOff = 0, defOff = 0, negD = 0; const ex = [];
for (const [L, tiers, seed, tw, origins] of [[18, 3, 900, [0, 0, 0], []], [18, 3, 4000, [0.3, -0.7, 1.1], [[1, 2, 0], [2, 0, 1]]], [54, 4, 4003, [0.05, 0.02, -0.03], [[1, 0, 2], [0, 1, 1], [2, 2, 0]]]]) {
  K.rd_init(L, tiers, 0, 1, Math.PI / 24, -1 / 3, 0.25); K.fd_set_twist(...tw);
  origins.forEach((o, i) => K.rd_set_origin(i + 1, ...o));
  new Float64Array(K.memory.buffer, K.rd_field_ptr(0), 12 * L ** 3).set(randomState(L, seed));
  K.rd_view();
  for (let j = 1; j < tiers; j++) {
    const l = L / 3 ** j, v = new Float64Array(K.memory.buffer, K.rd_view_ptr(j), 24 * l ** 3);
    for (let s = 0; s < l ** 3; s++) for (let c = 0; c < 6; c++) {
      const ar = v[24 * s + 2 * c], ai = v[24 * s + 2 * c + 1], W = v[24 * s + 12 + c], D = v[24 * s + 18 + c];
      const kept = ar * ar + ai * ai; recs++;
      if (kept + D !== W) { sumOff++; if (ex.length < 3) ex.push({ L, j, s, c, W, kept, D, sum: kept + D }); }
      if (W - kept !== D) defOff++;
      if (D < 0) negD++;
    }
  }
}
console.log(`records x components ${recs}; D != fl(W - sq(a)): ${defOff}; fl(sq(a) + D) != W: ${sumOff}; D below zero: ${negD}`);
console.log(JSON.stringify(ex));
