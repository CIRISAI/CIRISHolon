// Scratch: where along an isobar the temperature falls as the enthalpy rises (a patch with negative heat capacity).
import { loadSheet } from './sheet5.mjs';
const sh = loadSheet(process.argv[2] || new URL('../sheet4.json', import.meta.url).pathname, 64), O = sh.OUT, { EK, EA, EB } = sh, B = sh.bounds;
const NPR = +(process.argv[3] || 1500), NH = +(process.argv[4] || 60000), PLO = +(process.argv[5] || 101.325), PHI = +(process.argv[6] || 6.0e4 * 101325);
let falls = 0, worst = 0, wAt = '', pset = new Set(); const byEl = new Map(); let pmn = Infinity, pmx = 0, tmn = Infinity, tmx = 0;
for (let i = 0; i <= NPR; i++) {
  const p = PLO * Math.pow(PHI / PLO, i / NPR); let e = -1, lastT = NaN, lastJ = -2, lastE = -1;
  for (let j = 0; j <= NH; j++) {
    const h = B.hmin + (B.hmax - B.hmin) * j / NH; e = sh.readPH(p, h, e); if (e < 0) continue; const T = O[0];
    if (j - lastJ === 1 && T < lastT - 1e-9 * lastT) { falls++; pset.add(i); const d = lastT - T; const key = `${e} k${EK[e]} ${EA[e]}${EK[e] ? '-' + EB[e] : ''}`; byEl.set(key, (byEl.get(key) || 0) + 1);
      if (p < pmn) pmn = p; if (p > pmx) pmx = p; if (T < tmn) tmn = T; if (lastT > tmx) tmx = lastT;
      if (d > worst) { worst = d; wAt = `p ${p.toExponential(4)} Pa, h ${h.toFixed(0)}, T ${lastT.toFixed(4)} -> ${T.toFixed(4)} K, element ${key}`; } }
    lastT = T; lastJ = j; lastE = e;
  }
}
console.log(`${NPR + 1} pressures from ${PLO.toExponential(3)} to ${PHI.toExponential(3)} Pa x ${NH + 1} enthalpies: the temperature falls at ${falls} steps, on ${pset.size} pressures`);
if (falls) { console.log(`  pressures ${pmn.toExponential(4)} to ${pmx.toExponential(4)} Pa, temperatures ${tmn.toFixed(3)} to ${tmx.toFixed(3)} K; largest single fall ${worst.toExponential(3)} K (${wAt})`); for (const [k, v] of [...byEl].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  element ${k}: ${v} steps`); }
