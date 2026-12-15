// PLACE-MOVE-1, a check off the deciding view (the lead's request of 2026-12-14): from the start B_0, the weight on each SITE class
// (the sites' sum mod 3 along colour's axis, both spin states) against the weight on each band-+ sector class, beat by beat, as
// `br3ref site` asks them (kernel/s1x-place-move1). The read is off (h = 0).
// usage: node site_check.mjs <data dir> <tag> <tab> [moved-list file]
//   prints, over the modes: the largest weight off class 0 for site classes and for sector classes; at eps = 1 the modes split by
//   whether their sector weight moved; at a staked strength, the first beat at which class 0's weight falls under 1/2, site and sector
import { readFileSync } from 'node:fs';
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w)); return d.getFloat64(0); };
const [, , D, tag, tab] = process.argv;
const T = 64, ZW = 48 * 2 ** -52 * T;
const m = new Map();
for (const line of readFileSync(`${D}/${tab}`, 'utf8').split('\n')) { if (!line) continue; const sp = line.indexOf(' '); m.set(line.slice(0, sp), line.slice(sp + 1).trim().split(' ').slice(0, T).map(fx)); }
const modes = [...new Set([...m.keys()].map((k) => Number(k.split('|')[1])))].sort((a, b) => a - b);
const off = (kind, mi) => { const a = m.get(`${tag}|${mi}|${kind}|1`), b = m.get(`${tag}|${mi}|${kind}|2`); return a.map((v, t) => v + b[t]); };
const w0 = (kind, mi) => m.get(`${tag}|${mi}|${kind}|0`);
const cross = (v) => { for (let t = 0; t < T; t++) if (v[t] < 0.5) return t + 1; return -1; };
const fmt = (x) => x.toExponential(3);
let moved = 0, still = 0, siteMovedMax = 0, siteStillMax = 0, sectMovedMax = 0, sectStillMax = 0, site0min = Infinity;
const hist = new Map();
const beats = [];
for (const mi of modes) {
  const so = Math.max(...off('S', mi)), bo = Math.max(...off('B', mi));
  site0min = Math.min(site0min, ...w0('S', mi).map((v, t) => v + off('S', mi)[t]));
  if (bo > ZW) { moved++; siteMovedMax = Math.max(siteMovedMax, so); sectMovedMax = Math.max(sectMovedMax, bo); const key = (Math.round(bo * 9 * 1e4) / 1e4).toString(); hist.set(key, (hist.get(key) ?? 0) + 1); }
  else { still++; siteStillMax = Math.max(siteStillMax, so); sectStillMax = Math.max(sectStillMax, bo); }
  beats.push([mi, cross(w0('S', mi)), cross(w0('B', mi))]);
}
console.log(`SITE CHECK ${tag} (${tab}, h = 0, ${T} beats): ${modes.length} modes; sector weight moved (off class 0 over z_W) on ${moved}, still on ${still}`);
console.log(`  on the ${moved} that moved: largest sector weight off class 0 ${fmt(sectMovedMax)}; largest SITE weight off class 0 ${fmt(siteMovedMax)}`);
console.log(`  on the ${still} that stayed: largest sector weight off class 0 ${fmt(sectStillMax)}; largest SITE weight off class 0 ${fmt(siteStillMax)}`);
console.log(`  sector weight moved, in ninths (9 x largest, rounded to 1e-4): ${[...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k}: ${n}`).join(', ')}`);
console.log(`  total weight on the three site classes, smallest over modes and beats: ${site0min.toFixed(12)}`);
const sc = beats.filter((b) => b[1] > 0).length, bc = beats.filter((b) => b[2] > 0).length;
const med = (v) => { const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length ? (s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2) : NaN; };
console.log(`  first beat with class 0 under 1/2: site classes on ${sc} modes (median ${med(beats.filter((b) => b[1] > 0).map((b) => b[1]))}), sector classes on ${bc} modes (median ${med(beats.filter((b) => b[2] > 0).map((b) => b[2]))}); same beat on ${beats.filter((b) => b[1] > 0 && b[1] === b[2]).length}`);
