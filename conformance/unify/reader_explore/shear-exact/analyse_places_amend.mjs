// Tables from the out/*.json runs. Every number printed here comes from those kernel runs.
import fs from 'node:fs';
const J=f=>{ try { return JSON.parse(fs.readFileSync(f)); } catch { return null; } };
const M={q0:0,y1:1,y2:2,z1:3,x1:4};
console.log('== A. free one walker (contact off; exact, kernel N=1, even class): C_off(t), t=0..12');
for(const L of [4,6,8,10,12,16]){ const r=J(`out_places_amend/free_N1_L${L}.json`); if(!r) continue;
  for(const m of ['q0','y1']) console.log(`L=${String(L).padStart(2)} ${m}: `+r.self.map(v=>v[M[m]].toFixed(4)).join(' ')); }
console.log('\n== B. lab frame, contact on: rate constant read from the ratio  g(t) = -ln(X_on(t)/C_off(t)) * V_class / ((N-1) t)  [half-cell^3 per beat]');
console.log('   only beats with |C_off| >= 0.1; self = tagged walker, total = self + (N-1) cross; err = SE of the sampled mean (0 for exact enumeration)');
const runs=[[2,4,'enum'],[2,6,'enum'],[2,8,'enum'],[2,10,'phase'],[2,12,'phase'],[3,4,'enum'],[3,6,'phase'],[3,8,'phase'],[4,4,'phase'],[4,6,'phase']];
for(const [N,L,mode] of runs){ const on=J(`out_places_amend/on_N${N}_L${L}_${mode}.json`), off=J(`out_places_amend/free_N1_L${L}.json`); if(!on||!off) continue;
  for(const m of ['q0','y1']){ const i=M[m]; const rows=[];
    for(let t=1;t<=on.T;t++){ const f=off.self[t][i]; if(Math.abs(f)<0.1) continue;
      const s=on.self[t][i], c=on.cross[t][i], k=on.V/((N-1)*t);
      const gs=-Math.log(s/f)*k, gt=-Math.log((s+(N-1)*c)/f)*k, es=on.mode==='enum'?0:on.selfSE[t][i]/Math.abs(f)*k;
      rows.push(`t=${t}: self ${gs.toFixed(4)}${es?'+-'+es.toFixed(4):''} total ${gt.toFixed(4)}`); }
    console.log(`N=${N} L=${String(L).padStart(2)} V_class=${on.V} ${mode}(${on.nS}) ${m}: `+rows.join(' | ')); } }
console.log('\n== C. echo: forward T beats with contact, then the one-walker (free) inverse. Loss R(T) = 1 - E_self(T), read q0 (and y1).');
console.log('   g_echo(T) = R(T) * V_class / ((N-1) T)  [half-cell^3 per beat]; joint inverse: largest amplitude error and returned mode');
for(const [N,L,mode] of [[2,4,'enum'],[2,6,'enum'],[2,8,'enum'],[2,10,'phase'],[2,12,'phase'],[2,16,'phase'],[2,20,'phase'],[3,4,'phase'],[3,6,'phase'],[3,8,'phase'],[4,4,'phase']]){ const r=J(`out_places_amend/echo_N${N}_L${L}_${mode}.json`); if(!r) continue;
  console.log(`N=${N} L=${String(L).padStart(2)} V_class=${r.V} ${mode}(${r.nS}): joint inverse max|dpsi|=${r.jointInverseMaxAbsError.toExponential(2)} mode back=${r.jointInverseMode.toFixed(15)}; forward self q0 at T=${Math.max(...r.Ts)}: ${r.forwardSelfAtTmax[0].toFixed(6)}`);
  for(let it=0;it<r.Ts.length;it++){ const T=r.Ts[it], R=1-r.oneWalkerInverse[it][0], Ry=1-r.oneWalkerInverse[it][1], se=r.oneWalkerInverseSE[it][0], k=r.V/((N-1)*T);
    console.log(`   T=${String(T).padStart(2)} R_q0=${R.toExponential(4)}${mode==='enum'?'':' +- '+se.toExponential(1)}  R_y1=${Ry.toExponential(4)}  R/T=${(R/T).toExponential(3)}  g_echo=${(R*k).toFixed(4)}${mode==="enum"?"":" +- "+(se*k).toFixed(4)}`); } }
console.log('\n== D. contact-added decay of the tagged walker\'s current mode per beat against density (from the echo runs)');
console.log('   class run: all N walkers in one parity class of V_class=(L/2)^3 sites. Full box: every partner shares the class with weight 1/8 (checked at N=2, L=4), so Gamma_full = Gamma_class/8 at density N/L^3 per half-cell^3 = 8N/L^3 per cell^3.');
console.log('   gamma2 = Gamma_full L^3/(N-1) half-cell^3/beat; /24 gives cell^3/frame. k(y1) = 4 pi / L per cell. c = 6 half-cells/beat = 1 cell/frame.');
console.log('   N  L  T | density/cell^3 | Gamma_class/beat | Gamma_full/beat | Gamma_full/frame | gamma2 hc^3/beat | gamma2 cell^3/frame | k per cell | Gamma_full/k^2 cells^2/frame | mean free path/L (full box)');
for(const [N,L,mode] of [[2,4,'enum'],[2,6,'enum'],[2,8,'enum'],[2,10,'phase'],[2,12,'phase'],[2,16,'phase'],[2,20,'phase'],[3,4,'phase'],[3,6,'phase'],[3,8,'phase']]){ const r=J(`out_places_amend/echo_N${N}_L${L}_${mode}.json`); if(!r) continue;
  for(const it of [0,r.Ts.length-1]){ const T=r.Ts[it], R=1-r.oneWalkerInverse[it][0], Gc=R/T, Gf=Gc/8, g=Gc*r.V/(N-1), k=4*Math.PI/L;
    console.log(`   ${N} ${String(L).padStart(2)} ${String(T).padStart(2)} | ${(8*N/L**3).toExponential(3)} | ${Gc.toExponential(3)} | ${Gf.toExponential(3)} | ${(Gf/3).toExponential(3)} | ${g.toFixed(4)} | ${(g/24).toExponential(3)} | ${k.toFixed(4)} | ${(Gf/3/k**2).toExponential(3)} | ${(6/Gf/L).toExponential(2)}`); } }
console.log('\n== E. ratios and checks quoted in REPORT.md');
{ const a=J('out_places_amend/off_N2_L6_enum.json'), b=J('out_places_amend/free_N1_L6.json'); let d=0, c=0;
  for(let t=0;t<=a.T;t++) for(let i=0;i<6;i++){ d=Math.max(d,Math.abs(a.self[t][i]-b.self[t][i])); c=Math.max(c,Math.abs(a.cross[t][i])); }
  console.log(`contact off, N=2 L=6 (54 partner states, 12 beats, 6 mode reads): max |self - one-walker curve| = ${d.toExponential(2)}, max |cross| = ${c.toExponential(2)}`); }
const th=Math.PI/24, q=-1/3, c2=Math.cos(th/2)**2, six=6*(1-(c2/3+(2/3)*(c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q))));
console.log(`six independent pulses (hand formula, equals kernel one-pulse loss x 6): ${six.toFixed(6)} half-cell^3 per beat`);
const ge={};
for(const [N,L,mode] of [[2,4,'enum'],[2,6,'enum'],[2,8,'enum'],[2,10,'phase'],[2,12,'phase'],[2,16,'phase'],[2,20,'phase'],[3,4,'phase'],[3,6,'phase'],[3,8,'phase']]){ const r=J(`out_places_amend/echo_N${N}_L${L}_${mode}.json`); if(!r) continue;
  const g=r.Ts.map((T,it)=>(1-r.oneWalkerInverse[it][0])*r.V/((N-1)*T)); ge[`${N},${L}`]=Object.fromEntries(r.Ts.map((T,it)=>[T,g[it]]));
  console.log(`echo N=${N} L=${L}: g(T)/g(1) = ${r.Ts.map((T,it)=>`T=${T}: ${(g[it]/g[0]).toFixed(3)}`).join(', ')}; g(1)/six-pulse = ${(g[0]/six).toFixed(3)}; R_y1/R_q0 at T=1 = ${((1-r.oneWalkerInverse[0][1])/(1-r.oneWalkerInverse[0][0])).toFixed(4)}, at largest T = ${((1-r.oneWalkerInverse.at(-1)[1])/(1-r.oneWalkerInverse.at(-1)[0])).toFixed(4)}; 12 pi / g(1) = ${(12*Math.PI/g[0]).toFixed(0)} per half-cell^2`); }
for(const [L,Ns] of [[4,[3]],[6,[3]],[8,[3]]]) for(const N of Ns){ const a=ge[`2,${L}`], b=ge[`${N},${L}`]; if(!a||!b) continue;
  console.log(`echo per-partner additivity L=${L}: g(N=${N})/g(N=2) = ${Object.keys(b).filter(T=>a[T]!==undefined).map(T=>`T=${T}: ${(b[T]/a[T]).toFixed(4)}`).join(', ')}`); }
function labg(N,L,mode,i){ const on=J(`out_places_amend/on_N${N}_L${L}_${mode}.json`), off=J(`out_places_amend/free_N1_L${L}.json`); const o={};
  for(let t=1;t<=on.T;t++){ const f=off.self[t][i]; if(Math.abs(f)<0.1) continue; const s=on.self[t][i], c=on.cross[t][i], k=on.V/((N-1)*t);
    o[t]={self:-Math.log(s/f)*k,total:-Math.log((s+(N-1)*c)/f)*k}; } return o; }
for(const [N,L,mode] of [[2,8,'enum'],[2,10,'phase'],[2,12,'phase']]){ const o=labg(N,L,mode,0);
  console.log(`lab frame N=${N} L=${L} q0: total/self = ${Object.entries(o).map(([t,v])=>`t=${t}: ${(v.total/v.self).toFixed(3)}`).join(', ')}`); }
for(const [L,pairs] of [[4,[[3,'enum'],[4,'phase']]],[6,[[3,'phase'],[4,'phase']]],[8,[[3,'phase']]]]){ const a=labg(2,L,'enum',0);
  for(const [N,mode] of pairs){ const b=labg(N,L,mode,0);
    console.log(`lab frame per-partner additivity L=${L} q0: g_self(N=${N})/g_self(N=2) = ${Object.keys(b).filter(t=>a[t]).map(t=>`t=${t}: ${(b[t].self/a[t].self).toFixed(4)}`).join(', ')}`); } }
