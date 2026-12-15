// PLACE-MOVE-1, a beside-note on the answered tables (no new request): does the read's place cycle over the 64 beats?
// For each of the 378 deciding modes (2 pi eps): the class holding the most weight, beat by beat (beat 0: class 0); a move is a
// change of that class; the returns of class 0 (local maxima of w_0 above 1/2 after a move) with their beat and value.
// usage: node cycle_check.mjs <data dir> <tag> (E1, E2, E3)
import { readFileSync } from 'node:fs';
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w)); return d.getFloat64(0); };
const [, , D, tag] = process.argv;
const T = 64, NU = 48 * 2 ** -52;
const m = new Map();
for (const line of readFileSync(`${D}/${tag}.tab`, 'utf8').split('\n')) { if (!line) continue; const sp = line.indexOf(' '); m.set(line.slice(0, sp), line.slice(sp + 1).trim().split(' ').slice(0, T).map(fx)); }
const fold = (x) => Math.acos(Math.cos(x));
const modes = [];
for (const l of readFileSync(`${D}/${tag}.req.ref`, 'utf8').split('\n').filter(Boolean)) {
  const w = l.split(' '); if (w[6] !== '1') continue; const eps = fx(w[2]); const e = [0, ...w.slice(7, 12).map(fx)]; const om0 = fx(w[12]);
  // the 378: the 2 pi eps line, folded or not (amendment 2)
  let best = Infinity, r = 0; for (const rr of [1, 3]) for (const sg of [1, -1]) for (const a of [om0, -om0]) { let dep = 0; for (let j = 0; j < 6; j++) dep = Math.max(dep, Math.abs(fold(a + j * sg * 2 * Math.PI * eps * rr) - (om0 + e[j]))); if (dep < best) { best = dep; r = rr; } }
  if (r === 1 && best <= 6 * NU) modes.push(Number(w[1]));
}
const moves = new Map(), ret1 = [], ret1v = [], ret2 = [], ret2v = [];
for (const mi of modes) {
  const w = [0, 1, 2].map((l) => m.get(`${tag}|${mi}|0|${l}`));
  let cls = 0, n = 0;
  for (let t = 0; t < T; t++) { const c = [0, 1, 2].reduce((b, l) => (w[l][t] > w[b][t] ? l : b), 0); if (c !== cls) { n++; cls = c; } }
  moves.set(n, (moves.get(n) ?? 0) + 1);
  const w0 = [1, ...w[0]];
  let seenLow = false, k = 0;
  for (let t = 1; t < T; t++) {
    if (w0[t] < 0.5) seenLow = true;
    if (seenLow && w0[t] > 0.5 && w0[t] >= w0[t - 1] && w0[t] > w0[t + 1]) { if (k === 0) { ret1.push(t); ret1v.push(w0[t]); } else if (k === 1) { ret2.push(t); ret2v.push(w0[t]); } k++; seenLow = false; }
  }
}
const med = (v) => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
console.log(`CYCLE ${tag}: ${modes.length} modes; moves of the leading class in ${T} beats: ${[...moves.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k} moves on ${v}`).join(', ')}`);
console.log(`  first return of class 0 (w_0 back above 1/2): on ${ret1.length} modes, beat median ${med(ret1)} (range ${Math.min(...ret1)} to ${Math.max(...ret1)}), w_0 median ${med(ret1v).toFixed(6)} (smallest ${Math.min(...ret1v).toFixed(6)})`);
console.log(`  second return: on ${ret2.length} modes, beat median ${med(ret2)}, w_0 median ${ret2v.length ? med(ret2v).toFixed(6) : 'NaN'}`);
