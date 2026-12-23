// Scratch: the read by (p, h) along isobars: holes, the temperature falling, more than one element holding a point.
import { loadSheet } from './sheet2.mjs';
const sh = loadSheet(process.argv[2] || 'sheet4.json'), O = sh.OUT, { EK, EA, EB } = sh, B = sh.bounds;
const NP_ = +(process.argv[3] || 500), NH_ = +(process.argv[4] || 40000), PLO = +(process.argv[5] || B.pmin);
const kinds = new Map(); let holes = 0, tfall = 0, tAt = [], multi = 0, mAt = [], reads = 0, checked = 0;
const lab = (e) => `${EK[e]}:${EA[e]}${EK[e] ? '-' + EB[e] : ''}`;
for (let i = 0; i <= NP_; i++) {
  const p = PLO * Math.pow(B.pmax / PLO, (i + 0.37) / (NP_ + 1));
  let lastOk = -1, lastE = -1, lastT = 0, lastH = 0, seen = false, e = -1;
  for (let j = 0; j <= NH_; j++) {
    const h = B.hmin + (B.hmax - B.hmin) * j / NH_; e = sh.readPH(p, h, e);
    if (e < 0) continue; reads++;
    const T = O[0];
    if (seen && j - lastOk > 1) { holes++; const key = `${lab(lastE)} | ${lab(e)}`; const k = kinds.get(key) || { n: 0, w: 0, ex: '' }; k.n++; const w = h - lastH; if (w > k.w) { k.w = w; k.ex = `p ${p.toExponential(4)} h ${lastH.toFixed(0)}..${h.toFixed(0)}`; } kinds.set(key, k); }
    if (seen && j - lastOk === 1 && T < lastT - 1e-9 * lastT) { tfall++; if (tAt.length < 8) tAt.push(`p ${p.toExponential(4)} h ${h.toFixed(0)} T ${lastT.toFixed(4)} -> ${T.toFixed(4)} el ${lab(lastE)} -> ${lab(e)}`); }
    if ((i * 7 + j) % 997 === 0) { checked++; let cnt = 0, first = -1, second = -1; const T1 = O[0], v1 = O[2]; for (let q = 0; q < sh.ne; q++) if (sh.inPH(q, p, h)) { cnt++; if (first < 0) first = q; else if (second < 0 && (Math.abs(O[2] / v1 - 1) > 1e-6 || Math.abs(O[0] - T1) > 1e-6)) second = q; }
      if (second >= 0) { multi++; if (mAt.length < 8) mAt.push(`p ${p.toExponential(4)} h ${h.toFixed(0)}: ${lab(first)} and ${lab(second)}`); } sh.readPH(p, h, e); }
    seen = true; lastOk = j; lastE = e; lastT = O[0]; lastH = h;
  }
}
console.log(`${NP_ + 1} pressures x ${NH_ + 1} enthalpies, ${reads} good reads: ${holes} holes`);
for (const [k, v] of [...kinds].sort((a, b) => b[1].n - a[1].n)) console.log(`  ${k}: ${v.n} holes, widest ${v.w.toFixed(0)} J/kg (${v.ex})`);
console.log(`steps where the temperature falls: ${tfall}`); tAt.forEach((s) => console.log('  ' + s));
console.log(`points held by two elements that disagree: ${multi} of ${checked} checked`); mAt.forEach((s) => console.log('  ' + s));
