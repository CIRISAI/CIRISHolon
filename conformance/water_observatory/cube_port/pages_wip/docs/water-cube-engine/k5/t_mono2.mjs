import { loadSheet } from './sheet5.mjs';
const sh = loadSheet(new URL('../sheet4.json', import.meta.url).pathname, 64), O = sh.OUT, { EK, EA, EB, EN, NV, NU, NT, NP } = sh, B = sh.bounds;
for (const p of [1.18e7, 1.185e7, 1.6e7, 2.0e7, 2.1955e7, 2.2e7, 2.21e7, 2.3e7]) {
  let e = -1, tmaxSoFar = -1, fall = 0, hA = 0, hB = 0, tA = 0, tB = 0, lastT = NaN; const NH = 400000; let inFall = false, spans = [];
  for (let j = 0; j <= NH; j++) { const h = 1.5e6 + (3.4e6 - 1.5e6) * j / NH; e = sh.readPH(p, h, e); if (e < 0) continue; const T = O[0];
    if (T < tmaxSoFar - 1e-12) { if (!inFall) { inFall = true; hA = h; tA = tmaxSoFar; } if (tmaxSoFar - T > fall) { fall = tmaxSoFar - T; } hB = h; tB = T; }
    else { if (inFall) { spans.push(`h ${hA.toFixed(0)}..${hB.toFixed(0)} (T from ${tA.toFixed(4)} down by ${fall.toFixed(4)} K)`); inFall = false; fall = 0; } tmaxSoFar = T; }
  }
  console.log(`p ${(p / 1e6).toFixed(3)} MPa: ${spans.length ? spans.join('; ') : 'the temperature never falls'}`);
}
for (const e of [5256, 5351, 5352, 5353, 5354, 5355, 5356]) { const n = [0, 1, 2, 3].map((j) => EN[4 * e + j]); console.log(`element ${e} kind ${EK[e]} phase ${EA[e]}: ` + n.map((q) => `(v ${NV[q].toExponential(4)} T ${NT[q].toFixed(3)} p ${(NP[q] / 1e6).toFixed(4)} MPa)`).join(' ')); }
