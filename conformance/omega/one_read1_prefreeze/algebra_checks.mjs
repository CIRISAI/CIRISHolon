// ONE-READ-1 draft: algebra checks of the class map. Off every staked point: random parameters only.
// node algebra_checks.mjs   (no engine code, no staked parameter point)
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const R = (n, e) => [0,1,2].map(i => [0,1,2].map(j => (i===j?e:0) + (1-e)*n[i]*n[j]));
const mv = (m, v) => m.map(r => r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const mm = (a, b) => a.map((r,i) => [0,1,2].map(j => r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const Rz = (t) => [[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
const maxd = (a,b) => Math.max(...a.flat().map((x,i)=>Math.abs(x-b.flat()[i])));
const unit = v => { const s=Math.hypot(...v); return v.map(x=>x/s); };
let out = [];
// ---------- C1: the two-sector readop is R_n(e) on y = 0, n = (x: s2, z: -c2)
{ let worst = 0;
  for (let t=0;t<200;t++){ const p=0.02+0.96*rnd(), e=0.05+0.9*rnd();
    const s2=2*Math.sqrt(p*(1-p)), c2=2*p-1, v3=[s2,-s2,c2];
    let y=[rnd(),rnd(),rnd()-0.5]; // (A,B,X)
    const c=0.5*s2*(y[0]-y[1])+c2*y[2], f=(e-1)*c; const y2=y.map((x,j)=>x+f*v3[j]);
    const u=[y[2],0,(y[0]-y[1])/2]; const u2=mv(R([s2,0,-c2],e),u);
    worst=Math.max(worst,Math.abs(u2[0]-y2[2]),Math.abs(u2[2]-(y2[0]-y2[1])/2),Math.abs((y2[0]+y2[1])-(y[0]+y[1]))); }
  out.push(`C1 readop == R_n(e), n=(s2,0,-c2), trace kept: worst ${worst.toExponential(2)}`); }
// ---------- complex 2x2/4x4 helpers for the dilation
const cx=(a,b=0)=>[a,b], cm=(x,y)=>[x[0]*y[0]-x[1]*y[1],x[0]*y[1]+x[1]*y[0]], ca=(x,y)=>[x[0]+y[0],x[1]+y[1]], cc=x=>[x[0],-x[1]];
const MM=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,_,k)=>ca(s,cm(A[i][k],B[k][j])),cx(0))));
const DAG=A=>A[0].map((_,j)=>A.map((_,i)=>cc(A[i][j])));
const CONJ=A=>A.map(r=>r.map(cc));
const MD=(A,B)=>Math.max(...A.flat().map((x,i)=>Math.hypot(x[0]-B.flat()[i][0],x[1]-B.flat()[i][1])));
function U(n, th){ // exp(-i th (n.sigma) x sigma_x), (n.sigma)^2 = 1
  const s=[[cx(n[2]),cx(n[0],-n[1])],[cx(n[0],n[1]),cx(-n[2])]];
  const u=[...Array(4)].map(()=>[...Array(4)].map(()=>cx(0)));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let l=0;l<2;l++){
    const g=k!==l?s[i][j]:cx(0), id=(i===j&&k===l)?cx(Math.cos(th)):cx(0);
    u[2*i+k][2*j+l]=ca(id,cm(cx(0,-Math.sin(th)),g)); }
  return u; }
function channel(u, b){ // Bloch b -> Bloch after U on rho x |0><0|, bath traced
  const r=[[cx((1+b[2])/2),cx(b[0]/2,-b[1]/2)],[cx(b[0]/2,b[1]/2),cx((1-b[2])/2)]];
  const big=[...Array(4)].map(()=>[...Array(4)].map(()=>cx(0)));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)big[2*i][2*j]=r[i][j];
  const o=MM(MM(u,big),DAG(u)); const s=(i,j)=>ca(o[2*i][2*j],o[2*i+1][2*j+1]);
  return [2*s(1,0)[0], 2*s(1,0)[1], s(0,0)[0]-s(1,1)[0]]; }
// C2: dilation's reduced map is R_n(cos 2 theta) on the whole ball (y included); CPT identity iff n_y = 0
{ let worst=0, idEven=0, idOddMin=1e9, oddClass=0;
  for(let t=0;t<100;t++){ const n=unit([rnd()-0.5,0,rnd()-0.5]), th=0.6*rnd()+0.05, e=Math.cos(2*th);
    const u=U(n,th); const b=unit([rnd()-0.5,rnd()-0.5,rnd()-0.5]).map(x=>x*rnd());
    worst=Math.max(worst, ...channel(u,b).map((x,i)=>Math.abs(x-mv(R(n,e),b)[i])));
    idEven=Math.max(idEven, MD(CONJ(DAG(u)),u));
    const tt=0.3, no=unit([n[0],tt,n[2]]); const uo=U(no,th);
    idOddMin=Math.min(idOddMin, MD(CONJ(DAG(uo)),uo));
    oddClass=Math.max(oddClass, ...channel(uo,b).map((x,i)=>Math.abs(x-mv(R(no,e),b)[i]))); }
  out.push(`C2 dilation reduced map == R_n(cos2th) incl. y: worst ${worst.toExponential(2)}; |Theta U^-1 Theta^-1 - U| for n_y=0: ${idEven.toExponential(2)}; T-odd (n_y=0.3 before normalising): identity broken, smallest ${idOddMin.toFixed(3)}; its reduced map is R_n'(e) with n'=(s2,t,-c2)/norm to ${oddClass.toExponential(2)}`); }
// C3: channel (a) of MOVING-READ-1 on a two-site toy {on, off} x spin; compare R_n(e) and R_n(2e-1)
{ const n=unit([1,1,1]), h=0.37*rnd()+0.01, e=Math.exp(-h), tp=1-e;
  const sn=[[cx(n[2]),cx(n[0],-n[1])],[cx(n[0],n[1]),cx(-n[2])]];
  // state: spin b on site 'on' only; transverse factor after channel (a)
  const b=[0.3,-0.2,0.5]; const r=[[cx((1+b[2])/2),cx(b[0]/2,-b[1]/2)],[cx(b[0]/2,b[1]/2),cx((1-b[2])/2)]];
  const k0=(x)=>x.map(rr=>rr.map(v=>cm(cx(Math.sqrt(1-tp)),v)));
  const sr=MM(MM(sn,r),sn); const o=r.map((rr,i)=>rr.map((v,j)=>ca(cm(cx(1-tp),v),cm(cx(tp),sr[i][j]))));
  const bo=[2*o[1][0][0],2*o[1][0][1],o[0][0][0]-o[1][1][0]];
  const pa=mv(R(n,e),b), pb=mv(R(n,2*e-1),b);
  const dA=Math.max(...bo.map((x,i)=>Math.abs(x-pa[i]))), dB=Math.max(...bo.map((x,i)=>Math.abs(x-pb[i])));
  out.push(`C3 MOVING-READ-1 channel (a) on the plane, h=${h.toFixed(4)}: |vs R_n(e^-h)| = ${dA.toExponential(2)}, |vs R_n(2e^-h - 1)| = ${dB.toExponential(2)}; on-off coherence factor sqrt(1-2p) = sqrt(e^-h) = ${Math.sqrt(e).toFixed(6)}; Global variant = R_n(e^-h)`); }
// C4: azimuthal covariance R_z(phi) R_n(e) R_z(-phi) = R_{R_z(phi) n}(e)
{ let w=0; for(let t=0;t<100;t++){ const n=unit([rnd()-0.5,rnd()-0.5,rnd()-0.5]), e=rnd(), ph=6*rnd();
  w=Math.max(w, maxd(mm(mm(Rz(ph),R(n,e)),Rz(-ph)), R(mv(Rz(ph),n),e))); }
  out.push(`C4 azimuth: worst ${w.toExponential(2)} (floor 1 depends on the axis only through its polar angle chi)`); }
// C5: closure on one axis; two axes leave the class
{ let w=0, minOff=1e9; for(let t=0;t<100;t++){ const n=unit([rnd()-0.5,rnd()-0.5,rnd()-0.5]), m=unit([rnd()-0.5,rnd()-0.5,rnd()-0.5]), a=rnd(), b=rnd();
   w=Math.max(w, maxd(mm(R(n,a),R(n,b)),R(n,a*b)));
   const P=mm(R(n,a),R(m,b)); const asym=Math.max(...[0,1,2].flatMap(i=>[0,1,2].map(j=>Math.abs(P[i][j]-P[j][i])))); minOff=Math.min(minOff,asym); }
  out.push(`C5 R_n(a)R_n(b)=R_n(ab): ${w.toExponential(2)}; R_n(a)R_m(b) for n != m is not symmetric (class members are): smallest asymmetry over 100 pairs ${minOff.toExponential(2)}`); }
// C6: node rates. Beat = turn about z by Theta (generic), read R_n(e), e = exp(-h), small h. Amplitude rates per beat over h.
{ const res=[]; for(const chi of [0.41, 0.83, 1.29]){ const h=1e-5, n=[Math.sin(chi),0,Math.cos(chi)];
    const M=mm(Rz(2.0*Math.SQRT2),R(n,Math.exp(-h)));
    // power iteration on z and xy: track decay of M^T applied to vectors over many beats
    let vz=[0,0,1], vx=[1,0,0]; const N=20000; let Mk=[[1,0,0],[0,1,0],[0,0,1]];
    for(let i=0;i<N;i++) Mk=mm(M,Mk);
    const z=mv(Mk,vz)[2], xy=Math.hypot(...mv(Mk,vx).slice(0,2));
    res.push(`chi=${chi}: z ${(-Math.log(z)/N/h).toFixed(4)} (pred sin^2 = ${(Math.sin(chi)**2).toFixed(4)}), xy ${(-Math.log(xy)/N/h).toFixed(4)} (pred 1 - sin^2/2 = ${(1-Math.sin(chi)**2/2).toFixed(4)})`); }
  out.push(`C6 node amplitude rates per beat in units of h (|f|^2 rate is twice): ${res.join('; ')}. At chi = 60 deg the |f|^2 xy rate is 2 - 3/4 = 1.25 h, NODES-READ-1's number`); }
// C7: upkeep depends on the pump strength a, not on (n, e) alone. One mode, beat M = Rz(Theta) R_n(e).
{ const chi=0.77, n=[Math.sin(chi),0,Math.cos(chi)], e=Math.exp(-0.031), M=mm(Rz(0.137),R(n,e));
  const rows=[]; for(const a of [0.003,0.007,0.013,0.029]){
    let f=n.slice(); for(let i=0;i<200000;i++){ const g=mv(M,f); f=g.map((x,q)=>x+a*(n[q]-x)); }
    const bef=mv(M,f).reduce((s,x,q)=>s+x*n[q],0), rho=f.reduce((s,x,q)=>s+x*n[q],0);
    rows.push(`a=${a}: rho_ss ${rho.toFixed(5)}, rent/rho ${(a*(1-bef)/rho).toFixed(5)}`); }
  out.push(`C7 upkeep at fixed (n, e) as the pump strength a moves: ${rows.join('; ')}`); }
// C8: floor 3 at the commuting edge p = 1 (s2 = 0): readop commutes with evolve, ER = RE exactly
{ let w=0; for(let t=0;t<50;t++){ const p=1, s2=2*Math.sqrt(p*(1-p)), c2=2*p-1, v3=[s2,-s2,c2], e=rnd(), om=rnd(), sv=rnd()*0.1, eq=0.5;
   const rd=y=>{const c=0.5*s2*(y[0]-y[1])+c2*y[2], f=(e-1)*c; return y.map((x,j)=>x+f*v3[j]);};
   const ev=y=>[eq+(y[0]-eq)*Math.exp(-om)+sv, y[1], y[2]*Math.exp(-0.5*om)];
   const y=[rnd(),rnd(),rnd()-0.5]; const a=rd(ev(y)), b=ev(rd(y)); w=Math.max(w,...a.map((x,i)=>Math.abs(x-b[i]))); }
  out.push(`C8 floor 3 at p = 1: |ER - RE| over one frame ${w.toExponential(2)} (the read commutes with the travel: no change, no matter, for every e)`); }
// C9: kept-axis damping (outside the class) is a channel and moves the origin
{ const ek=0.97, e=0.6; const lam=[e,e,ek]; const ok = Math.abs(lam[0]+lam[1])<=1+lam[2]+1e-15 && Math.abs(lam[0]-lam[1])<=1-lam[2]+1e-15;
  out.push(`C9 diag(e, e, e_k) with e_k<1 is a channel (Fujiwara-Algoet: ${ok}); at a mode that does not turn f = n goes to e_k n: rate -ln e_k = ${(-Math.log(ek)).toFixed(4)} per read, not 0`); }
console.log(out.join('\n'));
