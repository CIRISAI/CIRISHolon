// Scratch: where the sheet holds a state, over temperature and pressure (what the sliders can ask for, and beyond).
import { loadSheet } from './sheet2.mjs';
const sheet = loadSheet(new URL('./' + (process.env.SHEET || 'sheet4.json'), import.meta.url).pathname); const { OUT, EA, EB, EC, EK } = sheet;
const name = 'VLhv6723'; // vapour, liquid, ice Ih, ice V, ice VI, ice VII, ice II, ice III
const Ts = []; for (let T = 200; T <= 800; T += (T < 300 ? 5 : 20)) Ts.push(T);
console.log('rows: log10 of the pressure in Pa, top 9.8 down to 2.0; columns: T from 200 K (5 K steps to 300 K, then 20 K steps to 800 K)');
console.log('V vapour  L liquid  h ice Ih  2 ice II  3 ice III  v ice V  6 ice VI  7 ice VII  space: no state');
let holes = 0, all = 0;
for (let lp = 9.8; lp >= 1.95; lp -= 0.1) {
  let row = '';
  for (const T of Ts) { const p = Math.pow(10, lp); all++; const s = sheet.stateTP(T, p); if (!s) { row += ' '; holes++; continue; }
    const e = s.e; let best = -1, bx = -1; for (let j = 0; j < 3; j++) { const ph = j === 0 ? EA[e] : j === 1 ? EB[e] : EC[e]; if (ph >= 0 && OUT[5 + j] > bx) { bx = OUT[5 + j]; best = ph; } }
    row += name[best] ?? '?'; }
  console.log(lp.toFixed(1).padStart(4) + ' |' + row + '|');
}
console.log(`${holes} of ${all} points hold no state`);
