// The reading of the slope's bound on HAND-9's carrier (HAND9_SLOPE_FORMS.md), from the run's own lines. d = light's price less the
// electron's; its slope in the strength is at least Pchi - N - P. Every N, P and Pchi is taken a tenth the wrong way first.
// NONE: between every two neighbouring strengths, the limit at 0 included, the lesser lam Pchi of the two ends is over the greater
// lam (N + P): d rises on (0, 1], and d(1) < 0 (HAND9_RESULTS.md), so d < 0 at every strength.
// P-CHI: the weight on no place, Pchi = 0: the rule must not stand.       usage: node read.mjs <folder of the run>
import { readFileSync } from 'node:fs';
const pc = (l) => Number(/off by (\S+) %/.exec(l)[1]), pick = (t) => [t.filter((l) => /^(light|the electron)'s price/.test(l)).map(pc), t.filter((l) => /plant/.test(l)).map(pc)];
if (process.argv[3] === 'known') { // the gate before any strength (amendment 4)
  const [good, bad] = pick(readFileSync(`${process.argv[2]}/known.txt`, 'utf8').split('\n')), ok = good.length === 2 && good.every((x) => x < 2) && bad.length === 2 && bad.every((x) => x > 2);
  console.log(`known answers off by ${good.join(' and ')} %, asked 2; their plants by ${bad.join(' and ')} %: ${ok ? 'green' : 'RED'}`); process.exit(ok ? 0 : 1); }
const dir = process.argv[2], text = (f) => readFileSync(`${dir}/${f}`, 'utf8').split('\n'), off = 0.1, D1 = -1.122566764, LAMS = [1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1];
const L = new Map(), E = new Map(); for (const l of text('light.txt')) { const m = /^light at (\S+): N = (\S+), Pchi = (\S+);/.exec(l); if (m) L.set(Number(m[1]), [Number(m[2]), Number(m[3])]); }
for (const l of text('electron.txt')) { const m = /^electron at (\S+): P = (\S+);/.exec(l); if (m) E.set(Number(m[1]), Number(m[2])); }
const lim = /lam N -> (\S+), lam Pchi -> (\S+), .*whole slope -> (\S+); from the record's weights (\S+)/.exec(text('limit.txt').join('\n'));
const R = LAMS.map((lam) => { if (!L.has(lam) || !E.has(lam)) throw new Error(`no line at ${lam}`); const [N, Q] = L.get(lam), P = E.get(lam); return { lam, a: lam * Q, b: lam * (N + P), N, P, Q }; });
R.push({ lam: 0, a: Number(lim[2]), b: Number(lim[1]), N: Number(lim[1]), P: 0, Q: Number(lim[2]) });
console.log('the strength, N, P, Pchi, Pchi / (N + P)'); for (const r of R) console.log(`   ${r.lam || '0+, times the strength'}  ${r.N.toFixed(5)}  ${r.P.toFixed(5)}  ${r.Q.toFixed(5)}  ${(r.a / r.b).toFixed(2)}`);
const gap = R.slice(1).map((r, i) => Math.min(R[i].a, r.a) / Math.max(R[i].b, r.b)), need = (1 + off) / (1 - off), rises = (on) => gap.every((g) => on * g > need);
console.log(`between neighbours the least Pchi over the greatest N + P: ${gap.map((g) => g.toFixed(2)).join(', ')}; asked ${need.toFixed(2)}`);
console.log(`READ: ${rises(1) ? `d rises on (0, 1] and is at most ${D1}: NONE, no strength of one price` : 'NOT SETTLED'}`);
console.log(`P-CHI: ${rises(0) ? 'still settled: MISSED' : 'not settled: convicted'}`);
const known = text('known.txt'), [good, bad] = pick(known), vol = Number(/band's volume (\S+),/.exec(known.join('\n'))[1]);
const g = good.length === 2 && good.every((x) => x < 2), b = bad.length === 2 && bad.every((x) => x > 2), v = Math.abs(vol / 4.959683 - 1) < 1e-3, w = Math.abs(Number(lim[3]) / Number(lim[4]) - 1) < 0.02;
console.log(`known answers off by ${good.join(' and ')} %, asked 2: ${g ? 'green' : 'RED'}; their plants by ${bad.join(' and ')} %: ${b ? 'convicted' : 'MISSED'}; the band's volume ${vol}: ${v ? 'green' : 'RED'}; the limit's whole slope ${lim[3]} against ${lim[4]}: ${w ? 'green' : 'RED'}`);
process.exitCode = g && b && v && w && !rises(0) ? 0 : 1;
