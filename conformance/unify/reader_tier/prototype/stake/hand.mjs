// hand.mjs: the one-pulse retention of the tagged current by hand (shear-exact REPORT.md, "hand formula"), at four charges,
// and the cells and edges the stake's tables use. Arithmetic only; no kernel is run.
const th = Math.PI / 24;
const keep = (q) => Math.cos(th / 2) ** 2 / 3 + (2 / 3) * (Math.cos(th / 2) ** 2 * Math.cos(2 * th * q) + 0.5 * Math.sin(th) * Math.sin(2 * th * q));
const Q = [['-1/3', -1 / 3], ['0', 0], ['+1/3', 1 / 3], ['+2/3', 2 / 3]];
const base = 1 - keep(-1 / 3);
for (const [name, q] of Q) { const k = keep(q), loss = 1 - k; console.log(`q = ${name.padStart(4)}: one-pulse retention ${k.toFixed(10)}, loss ${loss.toExponential(5)}, six pulses ${(6 * loss).toFixed(6)}, ratio to q = -1/3 ${(loss / base).toFixed(4)}`); }
const count = 6 * base, g8 = 0.056295;
console.log(`count at q = -1/3: ${count.toFixed(6)}; edges 0.70 and 1.20 of it: ${(0.7 * count).toFixed(4)} ${(1.2 * count).toFixed(4)}; a tenth of the lower edge ${(0.07 * count).toFixed(4)}`);
console.log(`a rent per unit area from the replayed g(8) = ${g8}: g(14) = ${(g8 * 14 / 8).toFixed(6)}; per unit length: ${(g8 * (14 / 8) ** 2).toFixed(6)}`);
console.log(`held pair: six pulses on a pair that stays together lose ${(1 - keep(-1 / 3) ** 6).toFixed(6)} of the current by retention^6 (the explorer's exact six-pulse loss on a held pair is 3.4053e-1)`);
const run8 = 0.056295 / count; console.log(`replayed g(8)/count = ${run8.toFixed(4)}`);
for (const [name, q] of Q.slice(1)) { const r = (1 - keep(q)) / base; console.log(`q = ${name}: COUNT cell ${r.toFixed(4)}, region [${(0.9 * r).toFixed(4)}, ${(1.1 * r).toFixed(4)}]`); }
// triple: the mirror sector, arithmetic on the explorer's three seen numbers (UUU on, off, and on at six times the angle)
const on = 2.6313e-3, off = 2.3542e-3, on6 = 4.9063e-3; const s1 = on - off, s6 = on6 - off; const b = (s6 - 6 * s1) / 30, a = s1 - b;
console.log(`triple, S = 3/2, beat 1: shift at theta ${s1.toExponential(4)}, at 6 theta ${s6.toExponential(4)}; odd part ${a.toExponential(4)}, even part ${b.toExponential(4)} (two terms kept); mirror sector by this arithmetic ${(off - a + b).toExponential(4)}, m = ${((-a + b) / s1).toFixed(3)}`);
