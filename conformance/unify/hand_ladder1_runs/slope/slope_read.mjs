// The two readings of the slope's bound, from the run's own lines. d = light's price less the electron's; its slope in the strength is
// at least Pchi - N - P (slope_light.mjs, slope_electron.mjs). Every N, P and Pchi is taken a twentieth the wrong way first.
// READ F3: between two neighbouring strengths, and between the lowest and the limit at 0, the lesser lam Pchi of the two ends is over
// the greater lam (N + P): d rises on (0, 1], and with d(1) < 0 (HAND-8) d < 0 at every strength.
// READ F5: above the last closing d(lam) <= d(1) + (1 - lam) max(N + P - Pchi), below 0: no strength of one price there.
// P-CHI: the weight on no place, Pchi = 0; neither reading may stand on it.       usage: node slope_read.mjs <folder of the run>
import { readFileSync } from 'node:fs';
const dir = process.argv[2], text = (f) => readFileSync(`${dir}/${f}`, 'utf8').split('\n'), off = 0.05, D1 = { F3: -0.0597277900, F5: -0.1150757298 }, e1 = 3.184e-5, last = 1.5 * (1 - Math.exp(-Math.PI / 3));
const L = new Map(), E = new Map(); for (const l of text('light.out')) { const m = /^(F\d) at (\S+): N = (\S+), Pchi = (\S+);/.exec(l); if (m) L.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4])]); }
for (const l of text('electron.out')) { const m = /^(F\d) at (\S+): P = (\S+);/.exec(l); if (m) E.set(`${m[1]} ${m[2]}`, Number(m[3])); }
const lim = /lam N -> (\S+), lam Pchi -> (\S+),/.exec(text('limit.out').join('\n')), rows = (F) => [...L].filter(([k]) => k.startsWith(F)).map(([k, [N, Q]]) => { const P = E.get(k); if (P === undefined) throw new Error(`no electron at ${k}`); return { lam: Number(k.slice(3)), N, Q, P }; }).sort((a, b) => b.lam - a.lam);
const rises = (R, on) => { const S = R.map(({ lam, N, Q, P }) => { const l = lam || 1; return [l * Q, l * (N + P)]; }); return S.slice(1).every((b, i) => on * Math.min(S[i][0], b[0]) * (1 - off) > Math.max(S[i][1], b[1]) * (1 + off)); },
  slack = (R) => { const S = R.map(({ lam, N, Q, P }) => { const l = lam || 1; return [l * Q, l * (N + P)]; }); return Math.min(...S.slice(1).map((b, i) => Math.min(S[i][0], b[0]) / Math.max(S[i][1], b[1]))); }, fall = (R, on) => Math.max(0, ...R.map(({ N, Q, P }) => (N + P) * (1 + off) - on * Q * (1 - off)));
const A = rows('F3'), B = rows('F5'), l0 = { lam: 0, N: Number(lim[1]), Q: Number(lim[2]), P: 0 };
console.log('F3: the strength, N, P, Pchi, Pchi / (N + P)'); for (const r of [...A, l0]) console.log(`   ${r.lam || '0+, times the strength'}  ${r.N.toFixed(5)}  ${r.P.toFixed(5)}  ${r.Q.toFixed(5)}  ${(r.Q / (r.N + r.P)).toFixed(2)}`);
console.log('F5: the strength, N, P, Pchi, N + P - Pchi'); for (const r of B) console.log(`   ${r.lam}  ${r.N.toFixed(4)}  ${r.P.toFixed(4)}  ${r.Q.toFixed(4)}  ${(r.N + r.P - r.Q).toFixed(4)}`);
const f3 = rises([...A, l0], 1) && D1.F3 < -e1, top = (on) => D1.F5 + e1 + (1 - last) * fall(B, on), f5 = top(1) < 0, p3 = rises([...A, l0], 0), p5 = top(0) < 0;
console.log(`READ F3: ${f3 ? `d rises on (0, 1] and is at most ${D1.F3}: NONE, no strength of one price` : 'NOT SETTLED'}; the least Pchi / (N + P) is ${Math.min(...[...A, l0].map(({ N, Q, P }) => Q / (N + P))).toFixed(2)}, between neighbours ${slack([...A, l0]).toFixed(2)}`);
console.log(`READ F5 above ${last.toFixed(5)}: ${f5 ? `d is at most ${top(1).toFixed(4)}: none there` : 'NOT SETTLED'}`);
console.log(`P-CHI: F3 ${p3 ? 'still settled: MISSED' : 'not settled: convicted'}; F5 ${p5 ? 'still settled: MISSED' : `not settled, the bound at ${top(0).toFixed(4)}: convicted`}`);
// the known answers, each within a fiftieth, and their plants outside it
const known = [...text('known.out')], pc = (l) => Number(/off by (\S+) %/.exec(l)[1]), good = known.filter((l) => /^(light's price|the electron's price|on F0)/.test(l)).map(pc), bad = known.filter((l) => /plant/.test(l)).map(pc);
console.log(`known answers: off by ${good.join(', ')} %; their plants by ${bad.join(', ')} %: ${good.length === 4 && good.every((x) => x < 2) && bad.length === 3 && bad.every((x) => x > 2) ? 'green, each plant convicted' : 'RED'}`);
