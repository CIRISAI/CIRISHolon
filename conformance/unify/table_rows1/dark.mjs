// Dark matter as the complete sixteen, one per baryon. Node only.
const pi=Math.PI, sqrt=Math.sqrt, mp=0.93827;
// the sixteen as left-handed words: [count, Q, B-L]
const W=[[3,2/3,1/3],[3,-1/3,1/3],[3,-2/3,-1/3],[3,1/3,-1/3],[1,0,-1],[1,-1,-1],[1,1,1],[1,0,1]];
const sum=f=>W.reduce((a,[n,q,x])=>a+n*f(q,x),0);
console.log('words',sum(()=>1),' sum Q',sum(q=>q).toFixed(12),' sum (B-L)',sum((q,x)=>x).toFixed(12),' sum Q^2',sum(q=>q*q),' sum (B-L)^2',sum((q,x)=>x*x));
const r=16/3; console.log('dark/baryon = 16/3 =',r.toFixed(4),' unit mass 16 m_p/3 =',(16*mp/3).toFixed(4),'GeV ; one word =',(mp/3*1e3).toFixed(1),'MeV');
const Ob=0.02237,eOb=0.00015,Oc=0.1200,eOc=0.0012; const m=Oc/Ob, e=m*sqrt((eOb/Ob)**2+(eOc/Oc)**2);
console.log('measured',m.toFixed(3),'+-',e.toFixed(3),' pull',((r-m)/e).toFixed(2),'sigma ; baryon share of matter 3/19 =',(3/19).toFixed(4),' measured',(Ob/(Ob+Oc)).toFixed(4));
// the horizon with 16/3 in place of the measured 5.36 (DERIVE_N_NOTE's line)
const rho_m536=5.1702e-124, rho_r=1.515e-127, inv_n0sq=1.38675e-122;
const rho_m=rho_m536*(1+r)/6.36; const invN2=inv_n0sq-(8*pi/3)*(rho_m+rho_r); const N=1/sqrt(invN2), n0=1/sqrt(inv_n0sq);
console.log('Omega_b h^2 from eta 0.02231 -> Omega_m h^2',(0.02231*(1+r)).toFixed(5),' N =',N.toExponential(4),' Omega_Lambda =',((n0/N)**2).toFixed(4),' Omega_m =',(1-(n0/N)**2).toFixed(4));
