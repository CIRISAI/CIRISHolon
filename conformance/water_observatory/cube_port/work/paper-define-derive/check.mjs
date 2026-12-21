// Cross-check of the transcription of papers/one_walk/one_walk.tex lines 1-919 (read-only reader "paper-define-derive").
// Everything here is derived from the paper's text; nothing is read from the repository at run time.
const PI = Math.PI;
// unit quaternions [re, i, j, k], Hamilton: e1 e2 = e3, e2 e3 = e1, e3 e1 = e2
const qmul = (p, q) => [
  p[0]*q[0] - p[1]*q[1] - p[2]*q[2] - p[3]*q[3],
  p[0]*q[1] + p[1]*q[0] + p[2]*q[3] - p[3]*q[2],
  p[0]*q[2] - p[1]*q[3] + p[2]*q[0] + p[3]*q[1],
  p[0]*q[3] + p[1]*q[2] - p[2]*q[1] + p[3]*q[0]];
const rot = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[a+1] = Math.sin(th); return q; };
// Definition 1.5 / 1.7: frames as lists (axis 0..2, size in half-cells), applied left to right in time
const F0 = [[0,1],[1,1],[2,2],[1,1],[0,1]];
const turnAxes = (l) => l.map(([a,n]) => [(a+1)%3, n]);
const F1 = turnAxes(F0), F2 = turnAxes(F1);
const BEAT = [...F0, ...F1, ...F2];
console.log('beat (dir,size), 1-based dirs:', BEAT.map(([a,n]) => `(${a+1},${n})`).join(' '));
// a step of n half-cells along a at momentum k (per cell) is the turn cos(n k_a/2) + sin(n k_a/2) e_a
const wave = (k, list) => list.reduce((acc, [a,n]) => qmul(rot(a, n*k[a]/2), acc), [1,0,0,0]); // newest on the left
// (a) Proposition 1.6: Re U_r(k) = cos k1 cos k2 cos k3 for r = 0,1,2
let maxErr = 0;
for (let i = 0; i < 2000; i++) {
  const k = [0,1,2].map(() => (Math.random()*2-1)*PI);
  const c = Math.cos(k[0])*Math.cos(k[1])*Math.cos(k[2]);
  for (const F of [F0,F1,F2]) maxErr = Math.max(maxErr, Math.abs(wave(k,F)[0]-c));
}
console.log('(a) max |Re U_r - c1c2c3| over 2000 random k, r=0,1,2:', maxErr.toExponential(2));
// (b) census of first return times on the grid k_a = 2 pi t_a / 32
const census = new Map(); let never = 0;
for (let t1 = 0; t1 < 32; t1++) for (let t2 = 0; t2 < 32; t2++) for (let t3 = 0; t3 < 32; t3++) {
  const c = Math.cos(2*PI*t1/32)*Math.cos(2*PI*t2/32)*Math.cos(2*PI*t3/32);
  const w = Math.acos(Math.max(-1, Math.min(1, c)));
  let P = 0;
  for (let p = 1; p <= 4096; p++) { const x = p*w/(2*PI); if (Math.abs(x-Math.round(x)) < 1e-9) { P = p; break; } }
  if (P) census.set(P, (census.get(P)||0)+1); else never++;
}
console.log('(b) first-return census (P:count):', [...census.entries()].sort((x,y)=>x[0]-y[0]).map(([p,n])=>`${p}:${n}`).join(' '),
  '| no return up to 4096 frames:', never, '| total', 32**3);
// group speeds of returning classes
const vel = (k) => { const c = k.map(Math.cos), s = k.map(Math.sin); const cw = c[0]*c[1]*c[2]; const sw = Math.sqrt(1-cw*cw);
  return [s[0]*c[1]*c[2]/sw, c[0]*s[1]*c[2]/sw, c[0]*c[1]*s[2]/sw]; };
const v36 = vel([PI/4, PI/4, 0]); console.log('    period-3/6 example (pi/4,pi/4,0): cos w =', (Math.cos(PI/4)**2).toFixed(4), 'v =', v36.map(x=>x.toFixed(6)).join(','), '|v| =', Math.hypot(...v36).toFixed(6));
// (c) Theorem 2.13: the 36 nodes (list from Lean BeatNodes.orbitCodes, used only to test the convention)
const th = Math.asin((Math.sqrt(5)-1)/2);
const orbits = [];
orbits.push({sign:+1, pts:[[0,0,0]]});
const ax = (v) => [[v,0,0],[-v,0,0],[0,v,0],[0,-v,0],[0,0,v],[0,0,-v]];
orbits.push({sign:-1, pts:ax(PI/3)});
orbits.push({sign:+1, pts:ax(2*PI/3)});
orbits.push({sign:-1, pts:[[PI,0,0],[0,PI,0],[0,0,PI]]});
orbits.push({sign:+1, pts:[[PI,PI,0],[PI,0,PI],[0,PI,PI]]});
orbits.push({sign:-1, pts:[[PI,PI,PI]]});
const signed = (v, prod) => { const out = []; for (const a of [1,-1]) for (const b of [1,-1]) for (const c of [1,-1]) if (a*b*c === prod) out.push([a*v,b*v,c*v]); return out; };
orbits.push({sign:+1, pts:signed(PI/2, +1)});
orbits.push({sign:-1, pts:signed(PI/2, -1)});
orbits.push({sign:-1, pts:signed(th, -1)});
orbits.push({sign:-1, pts:signed(PI-th, -1)});
let nNodes = 0, plus = 0, minus = 0, worst = 0;
for (const o of orbits) for (const k of o.pts) { const B = wave(k, BEAT); nNodes++; if (o.sign > 0) plus++; else minus++;
  worst = Math.max(worst, Math.abs(B[0]-o.sign), Math.abs(B[1]), Math.abs(B[2]), Math.abs(B[3])); }
console.log('(c) nodes:', nNodes, 'sizes', orbits.map(o=>o.pts.length).join(','), '+1 at', plus, '-1 at', minus, 'max deviation of beat from sign:', worst.toExponential(2), 'theta/pi =', (th/PI).toFixed(4));
// the opposite time order (first step on the left) at the orbit-8 point, to show the convention matters
const waveRev = (k, list) => list.reduce((acc, [a,n]) => qmul(acc, rot(a, n*k[a]/2)), [1,0,0,0]);
{ const k = signed(th,-1)[0]; const B = waveRev(k, BEAT); console.log('    reversed operator order at', k.map(x=>(x/PI).toFixed(4)).join(','), '-> Re', B[0].toFixed(6), '|vec|', Math.hypot(B[1],B[2],B[3]).toFixed(6)); }
// half-trace formula (Lean BeatNodes.H) vs product
{ let e = 0; for (let i = 0; i < 2000; i++) { const k = [0,1,2].map(() => (Math.random()*2-1)*PI); const c = k.map(Math.cos), s = k.map(Math.sin);
    const g = c[0]*c[1]*c[2], tau = s[0]*s[1]*s[2], e1 = c[0]+c[1]+c[2], p2 = c[0]**2+c[1]**2+c[2]**2;
    const H = g**3 - g*(1-g)*(e1 + (e1*e1-p2)/2) + tau*(1-g)**2; e = Math.max(e, Math.abs(H - wave(k,BEAT)[0])); }
  console.log('    max |H(c,tau) - Re beat| over 2000 random k:', e.toExponential(2)); }
// (d) Theorem 2.7 with the Lean turn 1 - cos(n * kappa_a), kappa per half-cell
const cum = (kap, p) => BEAT.slice(0,p).reduce((s,[a,n]) => s + 1 - Math.cos(n*kap[a]), 0);
const sig = (k) => [k[2], k[0], k[1]];
{ let e = 0, lone = 0; for (let i = 0; i < 2000; i++) { const k = [0,1,2].map(() => (Math.random()*2-1)*PI); const Phi = cum(k,15);
    const k1 = sig(k), k2 = sig(k1);
    for (const [p, want] of [[0,0],[5,1/3],[10,2/3],[15,1]]) e = Math.max(e, Math.abs((cum(k,p)+cum(k1,p)+cum(k2,p))/(3*Phi) - want));
    e = Math.max(e, Math.abs(cum(k,5)/Phi + cum(k1,5)/cum(k1,15) + cum(k2,5)/cum(k2,15) - 1)); lone = Math.max(lone, Math.abs(cum(k,5)/Phi - 1/3)); }
  console.log('(d) closed group shares 0,1/3,2/3,1 and sum of three shares = 1: max error', e.toExponential(2), '| a lone share is off 1/3 by up to', lone.toFixed(3)); }
// (e) Definition 1.8, Proposition 1.9, Theorem 2.6
const rec = (th, a) => [[Math.cos(th),0],[0,-a*Math.sin(th)]]; // complex pairs [re,im]
const ovl = (u, v) => u.reduce((s,ui,i) => [s[0]+ui[0]*v[i][0]+ui[1]*v[i][1], s[1]+ui[0]*v[i][1]-ui[1]*v[i][0]], [0,0]);
console.log('(e) <r+(pi/4),r-(pi/4)> =', ovl(rec(PI/4,1),rec(PI/4,-1)).map(x=>x.toExponential(1)).join(','),
  '| kept 3 x pi/12:', Math.cos(2*3*PI/12).toExponential(1), '| fresh 3 frames: cos^3(pi/6) =', (Math.cos(PI/6)**3).toFixed(6), '= 3sqrt3/8 =', (3*Math.sqrt(3)/8).toFixed(6),
  '| (2/3)^3 =', (8/27).toFixed(6), '| kept 15 x pi/60:', Math.cos(2*15*PI/60).toExponential(1), '| fresh 15: cos^15(pi/30) =', (Math.cos(PI/30)**15).toFixed(6));
// (f) Definitions 1.12, 1.13; Theorems 2.11, 2.12
{ const S = [1,-1]; let n = 0, sQ = 0, sY = 0, sY3 = 0, sYT = 0, sQ2 = 0, sT2 = 0; const byM = {}; let tHalf = 0;
  for (const s1 of S) for (const s2 of S) for (const s3 of S) for (const w1 of S) for (const w2 of S) {
    if (s1*s2*s3*w1*w2 !== 1) continue; n++;
    const Q6 = 3*w1 + s1+s2+s3, T4 = w1-w2, Y12 = 3*w1+3*w2+2*(s1+s2+s3); const m = [s1,s2,s3].filter(x=>x===1).length;
    sQ += Q6; sY += Y12; sY3 += Y12**3; if (T4 !== 0) { sYT += Y12; tHalf++; } sQ2 += Q6*Q6; sT2 += (T4/4)**2;
    byM[`${w1},${m}`] = (byM[`${w1},${m}`]||0)+1; }
  console.log('(f) allowed', n, '| sum 6Q', sQ, '| sum 12Y', sY, '| sum (12Y)^3', sY3, '| sum_{T3!=0} 12Y', sYT, '| sum (6Q)^2', sQ2, '-> sum Q^2 =', sQ2/36,
    '| words with T3=+-1/2:', tHalf, '| sum T3^2 =', sT2, '| counts by (w1,m):', JSON.stringify(byM)); }
// (g) Lemma 2.15 and the cone weights after it
{ const cones = [[1,+1,1,1],[3,-1,11/3,19/27],[3,+1,3,1/3],[1,-1,3,1/3]]; let se = 0, sb = 0; for (const [mult,s,e,b] of cones) { se += mult*s*e; sb += mult*s*b; }
  console.log('(g) sum s e =', se.toFixed(6), '| sum s b =', sb.toFixed(6), '(-4/9 =', (-4/9).toFixed(6), ') | weight at c=1:', (se-sb).toFixed(6), '(-32/9 =', (-32/9).toFixed(6), ')',
    '| 3/2*32/9 =', (1.5*32/9).toFixed(6), '| (16/3)/(24 pi^2) =', ((16/3)/(24*PI*PI)).toFixed(8), '= 2/(9 pi^2) =', (2/(9*PI*PI)).toFixed(8),
    '| (16 ln3 - 3)/(72 pi^2) =', ((16*Math.log(3)-3)/(72*PI*PI)).toFixed(8), '| minus computed 0.0205139:', ((16*Math.log(3)-3)/(72*PI*PI)-0.0205139).toExponential(2)); }
// (h) Lemma 2.16 / Proposition 2.17
{ const m = (v) => 4/(1-v)**2; const r3 = Math.sqrt(3);
  console.log('(h) m(-1), m(0), m(1/sqrt3) =', m(-1), m(0), m(1/r3).toFixed(6), '(12+6sqrt3 =', (12+6*r3).toFixed(6), ') | gap ratio =', (((12+6*r3)**2-1)/15).toFixed(6),
    '| other member: m(-1/sqrt3) =', m(-1/r3).toFixed(6), 'gap ratio', (((12-6*r3)**2-1)/15).toFixed(6), '| dwells (3+-sqrt3)/2 =', ((3+r3)/2).toFixed(6), ((3-r3)/2).toFixed(6), 'ratio', ((3+r3)/(3-r3)).toFixed(6), '(2+sqrt3 =', (2+r3).toFixed(6), ')'); }
// (i) Lemma 2.23 premises
{ const nu = 0.5129, ct = 1.88e-4, x0 = 0.0213699295377, X = 3/16*x0;
  console.log('(i) X = (3/16) x0 =', X.toExponential(6), '| 21 ct =', (21*ct).toExponential(4), '22 ct =', (22*ct).toExponential(4), '| eps(21330) =', (nu/(2*21330)).toExponential(4), '| 15*1.21e-5 =', (15*1.21e-5).toExponential(4)); }
// (j) Theorems 2.1, 2.2, 2.20: forward piece, odd counts
{ let p = [0,0,0]; const odd = (x) => x.filter(v => ((v%2)+2)%2 === 1).length; const seq = [odd(p)]; const half = [odd(p)];
  for (const [a,n] of BEAT) { for (let h = 0; h < n; h++) { p = p.slice(); p[a] += 1; half.push(odd(p)); } seq.push(odd(p)); }
  console.log('(j) odd(p(n)) after each whole step:', seq.join(''), '| along the half-cells:', half.join(''), '| p(15) =', p.join(',')); }
// (k) Theorem 2.24: compounded leak, zero only at the origin among the corners; value at a few points
{ const K = (lam, k) => 1 - BEAT.reduce((pr,[a,n]) => pr*(1 - lam*(2/3)*Math.sin(n*k[a]/2)**2), 1);
  console.log('(k) K_1 at origin', K(1,[0,0,0]).toFixed(6), '| at (pi,0,0)', K(1,[PI,0,0]).toFixed(6), '| at (pi,pi,0)', K(1,[PI,PI,0]).toFixed(6), '| at (pi,pi,pi)', K(1,[PI,PI,PI]).toFixed(6)); }
// (l) Rulings 2.35-2.36 arithmetic, Lemma 2.18
console.log('(l) 8 * g^2/4 = 2 g^2 = 1 -> g^2 = 1/2, 4pi/g^2 =', (4*PI/0.5).toFixed(6), '= 8pi =', (8*PI).toFixed(6), '| theta^2 = 6 g^2 =', 6*0.5, '| e^2 = 3/16 =', 3/16, '= 1/2*3/8 =', 0.5*3/8,
  '| exact whole: sin^2(theta/4) = 3/16 -> theta =', (4*Math.asin(Math.sqrt(3/16))).toFixed(6), 'vs sqrt3 =', Math.sqrt(3).toFixed(6), '| w(ln16) = 2 sqrt(ln 16) =', (2*Math.sqrt(Math.log(16))).toFixed(6), 'Planck lengths (the step), /3 =', (2*Math.sqrt(Math.log(16))/3).toFixed(6));
