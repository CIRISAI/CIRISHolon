// k4: closure and reader arithmetic. Inputs: this directory's kernel-run outputs
// (out_k3_L24.json one-beat constants; out_k3c_L24.txt stationary window beats 4..8) and zone quadrature.
// Closure (named): molecular chaos + first Chapman-Enskog approximation (one trial moment per coefficient)
// of the linearised collision operator whose pair transition weights are the kernel's. It is a closure.
import {readFileSync} from 'node:fs';
import {omegaGrad} from './walk_places_amend.mjs';
const one=JSON.parse(readFileSync('out_k3_L24_places_amend.json','utf8'));
const st=JSON.parse(readFileSync('out_k3c_L24_places_amend.txt','utf8').trim().split('\n').pop()).per_frame;
// zone moments, midpoint N^3, p per cell, v in cells/frame
function zone(N){ let n=0,v2=0,vx2=0,pv=[0,0,0,0,0,0],vv=0,p2=0;
  for(let a=0;a<N;a++) for(let b=0;b<N;b++) for(let c=0;c<N;c++){
    const p=[-Math.PI+(a+0.5)*2*Math.PI/N,-Math.PI+(b+0.5)*2*Math.PI/N,-Math.PI+(c+0.5)*2*Math.PI/N];
    const v=omegaGrad(p.map(x=>x/2)).v.map(x=>x/3);
    v2+=v[0]**2+v[1]**2+v[2]**2; vx2+=v[0]**2; p2+=p[0]**2; vv+=v[0]**2*v[1]**2;
    let i=0; for(let x=0;x<3;x++) for(let y=0;y<3;y++) if(x!==y) pv[i++]+=p[x]**2*v[y]**2; n++; }
  return {N,v2:v2/n,vx2:vx2/n,px2:p2/n,pa2vb2:pv.map(x=>x/n),vx2vy2:vv/n}; }
const z=zone(96);
console.log('zone N=96:',JSON.stringify(z));
const V2=z.v2, CS=Math.sqrt(z.v2/3), PX2=Math.PI**2/3, PHI2=z.pa2vb2.reduce((s,x)=>s+x,0)/6, VRMS=Math.sqrt(z.v2);
console.log(`<v^2>=${V2.toFixed(6)} (cells/frame)^2; c_s=sqrt(<v^2>/3)=${CS.toFixed(5)} cells/frame; rms speed ${VRMS.toFixed(5)}; <p_a^2 v_b^2> mean of six=${PHI2.toFixed(6)} (k3 normalised with 0.141192)`);
// closed form: six pulses added incoherently, spins maximally mixed: 6 * (1/4) Tr |C-1|^2
const th=Math.PI/24,q=-1/3; const ph=[-th*(1-q),-th*q,-th*q,th*q]; // singlet, triplet M=+-1 along n (2), triplet M=0
const perPulse=ph.reduce((s,a)=>s+4*Math.sin(a/2)**2,0)/4;
console.log(`six incoherent pulses: 6*(1/4)Tr|C-1|^2 = ${(6*perPulse).toFixed(6)} cells^3/beat = ${(2*perPulse).toFixed(6)} cells^3/frame; kernel one-beat (L=24) ${one.g_out_cells3_per_beat.toFixed(6)} +- ${one.g_out_se.toFixed(6)} cells^3/beat; ratio ${(one.g_out_cells3_per_beat/(6*perPulse)).toFixed(4)}`);
const fix=0.141192/PHI2;      // renormalise gamma_eta to the six-pair mean
const sets={
 'one beat (coherence dropped each beat), L=24':{out:one.gamma_out_per_frame,v:one.gamma_v_per_frame,J:one.gamma_J_per_frame,P:one.gamma_P_umklapp_per_frame,eta:one.gamma_eta_per_frame*fix,etaN:one.gamma_eta_normal_only_per_frame*fix},
 'stationary (beats 4..8, coherence kept), L=24':{out:st.gamma_out,v:st.gamma_v,J:st.gamma_J,P:st.gamma_P,eta:st.gamma_eta*fix,etaN:st.gamma_eta_normal*fix}};
const CELL=1.794e-35, FRAME=5.98e-44, C=CELL/FRAME, NUW=1.003e-6, CW=1482, DW=2.0e-9;
console.log(`walk units: cell*c = ${(CELL*C).toExponential(4)} m^2/s, c = ${C.toExponential(4)} m/s; water 20 C: nu/c_s = ${(NUW/CW).toExponential(4)} m, Sc = ${(NUW/DW).toFixed(0)}`);
for(const [name,g] of Object.entries(sets)){
  console.log('\n== rate constants, cells^3/frame:',name); console.log(JSON.stringify(Object.fromEntries(Object.entries(g).map(([k,v])=>[k,+v.toFixed(6)]))));
  console.log(`ratios to gamma_out: v ${(g.v/g.out).toFixed(3)}  J ${(g.J/g.out).toFixed(3)}  P(umklapp) ${(g.P/g.out).toFixed(3)}  eta ${(g.eta/g.out).toFixed(3)}  eta, normal processes only ${(g.etaN/g.out).toFixed(3)};  gamma_P/gamma_eta = ${(g.P/g.eta).toFixed(3)}`);
  const A_nu=PHI2/(PX2*g.eta), A_nu2=z.vx2/g.eta, A_D=V2/(3*g.v), A_l=VRMS/g.out, A_Dc=z.vx2/g.J;
  console.log(`n*nu = <p_a^2 v_b^2>/(<p_a^2> gamma_eta) = ${A_nu.toFixed(4)} /cell/frame  [lattice-gas form c_s^2/gamma_eta = ${A_nu2.toFixed(4)}]`);
  console.log(`n*D_self = <v^2>/(3 gamma_v) = ${A_D.toFixed(4)};  n*D_density = c_s^2/gamma_J = ${A_Dc.toFixed(4)};  n*mean free path = v_rms/gamma_out = ${A_l.toFixed(3)} cells;  Schmidt-like nu/D_self = ${(A_nu/A_D).toFixed(3)} [${(A_nu2/A_D).toFixed(3)} in the lattice-gas form]`);
  const qlo=Math.sqrt(g.P*g.eta*PX2/PHI2), qhi=1/A_l;
  console.log(`shear decay Gamma(q) = n*gamma_P + nu q^2: viscous term exceeds the q=0 loss only for q > ${qlo.toFixed(4)}*n per cell; hydrodynamics needs q << 1/mfp = ${qhi.toFixed(4)}*n per cell; ratio ${(qlo/qhi).toFixed(2)}`);
  console.log(`density mode w^2 + i w n gamma_J - c_s^2 q^2 = 0: propagates only for q > n*gamma_J/(2 c_s) = ${(g.J/(2*CS)).toFixed(4)}*n per cell (wavelength < ${(2*Math.PI/(g.J/(2*CS))).toFixed(0)}/n cells = ${(2*Math.PI/(g.J/(2*CS))/A_l).toFixed(1)} mean free paths)`);
  console.log(' n/cell | nu cells^2/frame | D_self | nu/c_s cells | mfp cells | mean free time frames | spacing n^-1/3 | (nu/c_s)/spacing || tier j of nu_water | tier cell m | similarity cell a m | tier-equivalent | tick t s | a/t m/s');
  for(const n of [1/72,1/8,1,3]){
    const nu=A_nu/n, D=A_D/n, lam=nu/CS, mfp=A_l/n, tau=1/(n*g.out), sp=n**(-1/3);
    const three=NUW/(CELL*C*nu), j=Math.log(three)/Math.log(3);
    const a=(NUW/CW)/lam, t=a*CS/CW;
    console.log(` ${n.toFixed(5)} | ${nu.toFixed(3)} | ${D.toFixed(3)} | ${lam.toFixed(3)} | ${mfp.toFixed(2)} | ${tau.toFixed(1)} | ${sp.toFixed(3)} | ${(lam/sp).toFixed(3)} || ${j.toFixed(2)} | ${(three*CELL).toExponential(3)} | ${a.toExponential(3)} | ${(Math.log(a/CELL)/Math.log(3)).toFixed(2)} | ${t.toExponential(3)} | ${(a/t).toFixed(0)}`);
  }
  const nstar=(CS/(2.2*g.eta)*PHI2/PX2/CS)**1.5; // (nu/c_s)/spacing = (A_nu/CS) n^(-2/3) = 2.2
  console.log(`density at which (nu/c_s)/spacing = 2.2 (water's N6 value): n = ${((A_nu/CS/2.2)**1.5).toFixed(2)} per cell (the cell holds three)`);
  console.log(`tier reader at the nu_water tier: sound-like speed c_s*c = ${(CS*C).toExponential(3)} m/s = ${(CS*C/CW).toExponential(3)} x water's; frames per similarity tick = ${(C*CS/CW).toFixed(0)}`);
}
