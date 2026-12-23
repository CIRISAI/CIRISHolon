// Scratch: the lens found directly against the prototype's scans along the isobar (hReturn's 257 steps, scan's 513).
import { loadSheet } from './sheet5.mjs';
const sh = loadSheet(new URL('../sheet4.json', import.meta.url).pathname, 64), { OUT, EK, EA, EB } = sh, B = sh.bounds;
const hRetScan = (p) => { for (let i = 256; i >= 0; i--) { const e = sh.readPH(p, B.hmin + (B.hmax - B.hmin) * i / 256, -1); if (e >= 0 && EK[e] === 1 && EA[e] === 0) return OUT[12] + p * OUT[9]; } return NaN; };
const scan = (p) => { let tb = NaN, tm = NaN, lm = 0; for (let i = 0; i <= 512; i++) { const e = sh.readPH(p, B.hmin + (B.hmax - B.hmin) * i / 512, -1); if (e < 0 || EK[e] !== 1) continue; const a = EA[e], b = EB[e];
  if (a === 0) tb = OUT[0]; else if ((a === 1 && b >= 2) || (b === 1 && a >= 2)) { tm = OUT[0]; lm = Math.abs((OUT[12] + p * OUT[9]) - (OUT[11] + p * OUT[8])); } } return { tb, tm, lm }; };
let n = 0, multiV = 0, multiM = 0, missV = 0, missM = 0, extraV = 0, extraM = 0, dH = 0, dTb = 0, dTm = 0, dL = 0; const worst = [];
for (let i = 0; i <= 4000; i++) {
  const p = Math.exp(Math.log(101.325) + (Math.log(6.0e4 * 101325) - Math.log(101.325)) * i / 4000); n++;
  const nv = sh.lensAt(p, 0, true), nm = sh.lensAt(p, 1, true); if (nv > 1) multiV++; if (nm > 1) multiM++;
  const s = scan(p), hr = hRetScan(p);
  const ev = sh.lensAt(p, 0, false); const hv = ev >= 0 ? OUT[12] + p * OUT[9] : NaN, tb = ev >= 0 ? OUT[0] : NaN;
  const em = sh.lensAt(p, 1, false); const tm = em >= 0 ? OUT[0] : NaN, lm = em >= 0 ? Math.abs((OUT[12] + p * OUT[9]) - (OUT[11] + p * OUT[8])) : 0;
  if (hr === hr && !(hv === hv)) missV++; if (!(hr === hr) && hv === hv) { extraV++; if (worst.length < 6) worst.push(`vapour lens the scan missed at p ${p.toExponential(5)} Pa (T ${tb.toFixed(3)} K)`); }
  if (s.tm === s.tm && !(tm === tm)) missM++; if (!(s.tm === s.tm) && tm === tm) extraM++;
  if (hr === hr && hv === hv) dH = Math.max(dH, Math.abs(hr - hv)); if (s.tb === s.tb && tb === tb) dTb = Math.max(dTb, Math.abs(s.tb - tb));
  if (s.tm === s.tm && tm === tm) { dTm = Math.max(dTm, Math.abs(s.tm - tm)); dL = Math.max(dL, Math.abs(s.lm - lm)); }
}
console.log(`${n} pressures from 1e-3 atm to 6e4 atm: more than one vapour lens at ${multiV}, more than one melting lens at ${multiM}`);
console.log(`vapour lens: the scan found one and the direct search none at ${missV}; the direct search found one the scan missed at ${extraV}; where both, largest gap in the returned enthalpy ${dH.toExponential(2)} J/kg, in the boiling temperature ${dTb.toExponential(2)} K`);
console.log(`melting lens: scan only ${missM}; direct only ${extraM}; largest gap in the temperature ${dTm.toExponential(2)} K, in the heat ${dL.toExponential(2)} J/kg`);
for (const w of worst) console.log('  ' + w);
