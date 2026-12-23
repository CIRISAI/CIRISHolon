// The Freeze button at n cells a side: each wet layer's ice (share of its dense volume, with the least and the most
// among the layer's cells), mean pressure and mean temperature, at steps of the cube's time. Layer 0 is the floor's.
//   sh eng5.sh <sheet5.bin> layers [cells a side = 15] [from = 4 s] [to = 24 s] [every = 0.5 s]
// FACES=all (or top, floor, wall, none) runs this on the cube's faces; without it the heat is the bath's, the rule this file's logs were read on.
const n = +(process.argv[2] || 15), t0 = +(process.argv[3] || 4), t1 = +(process.argv[4] || 24), every = +(process.argv[5] || 0.5);
const { Cube, ATM } = await import('./cube_ctl.mjs'); const { EMPTY } = await import('./flow3.mjs');
const C = new Cube(n, { faces: process.env.FACES || 'bath' }), F = C.F, SZ = n * n;
C.set({ tempK: 213, pressAtm: 1 });
const row = () => { const out = [];
  for (let k = 0; k < n; k++) { let fi = 0, fl = 0, p = 0, t = 0, w = 0, lo = 1, hi = 0, uz = 0;
    for (let q = 0; q < SZ; q++) { const c = k * SZ + q; if (F.ST[c] === EMPTY) continue; const d = F.FL[c] + F.FI[c]; const s = d > 0 ? F.FI[c] / d : 0; fi += F.FI[c]; fl += F.FL[c]; p += F.P[c]; t += F.T[c]; w++; if (s < lo) lo = s; if (s > hi) hi = s; const u = Math.abs(F.UZ[c + SZ] || 0); if (u > uz) uz = u; }
    if (!w) continue; out.push(`${k}:${(100 * fi / (fi + fl)).toFixed(0).padStart(3)}% [${(100 * lo).toFixed(0)}-${(100 * hi).toFixed(0)}] ${(p / w / ATM).toFixed(0).padStart(4)}atm ${(t / w).toFixed(2)}K`); }
  console.log(`t ${F.time.toFixed(2).padStart(6)}  ` + out.join(' | ')); };
let next = t0;
while (F.time < t1) { C.tick(); if (F.time >= next) { row(); next += every; } }
