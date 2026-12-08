// Basic arithmetic for the fair table's owed rows. Node only.
const pi=Math.PI, ln=Math.log, sqrt=Math.sqrt;
const MZ=91.1876, aemInv=127.951, s2meas=0.23122, asMeas=0.1180;
// --- 1. Scale of unification from the horizon and the Higgs value
const hc=1.973269804e-7;                     // eV m
const H0=67.4, OL=0.685;                     // km/s/Mpc, share
const Mpc=3.0856775814e22, G=6.67430e-11, c=2.99792458e8, eVJ=1.602176634e-19;
const H=H0*1e3/Mpc, rhoc=3*H*H/(8*pi*G)*c*c; // J/m^3
const rhoL=OL*rhoc/eVJ;                      // eV/m^3
const m1=Math.pow(rhoL*hc**3,0.25);          // eV : rho_Lambda^(1/4)
const vu=174.10;                              // GeV (v/sqrt2 times sin beta ~ 1 at tan beta 50)
const Mstar=vu*vu/(m1*1e-9);                 // GeV
console.log('rho_L^(1/4) =',(m1*1e3).toFixed(4),'meV ; M* = v_u^2/m =',Mstar.toExponential(4),'GeV');
// --- 2. Couplings from alpha_em alone, with M_U = M* (one loop, MSSM from M_Z)
const b=[33/5,1,-3];
function fromAem(MU){const L=ln(MU/MZ); const aU=(aemInv-(12/(2*pi))*L)*3/8;
  const a=b.map(x=>aU+x/(2*pi)*L); return {L,aU,s2:a[1]/aemInv,as:1/a[2]};}
for(const MU of [1.08e16,Mstar,1.494e16,1.86e16]){const r=fromAem(MU);
  console.log('M_U',MU.toExponential(3),'1/alpha_U',r.aU.toFixed(3),'sin2',r.s2.toFixed(5),'alpha_s(1 loop)',r.as.toFixed(4));}
// shift of the engine's two-loop numbers (sin2 = measured, alpha_s = 0.1196 at M_U = 1.494e16) when M_U moves to M*
function shift(MU){const dL=ln(MU/1.494e16); const daU=-(12/(2*pi))*dL*3/8;
  const d2=daU+dL/(2*pi), d3=daU-3*dL/(2*pi);
  return {s2:s2meas+d2/aemInv, as:1/(1/0.1196+d3)};}
for(const MU of [1.08e16,Mstar,1.86e16]){const r=shift(MU);console.log('two-loop shifted to M_U',MU.toExponential(3),'sin2',r.s2.toFixed(5),'alpha_s',r.as.toFixed(4));}
// --- 3. Light Higgs mass over the partner window (leading log, no mixing; running top 163.5 and pole 172.6)
const v=246.22, c2b=(1-2500)/(1+2500);
for(const mt of [163.5,172.6]) for(const MS of [833,1500,2764]){
  const m2=MZ*MZ*c2b*c2b+3*mt**4/(2*pi*pi*v*v)*ln(MS*MS/(mt*mt)); console.log('m_t',mt,'M_S',MS,'m_h',sqrt(m2).toFixed(1));}
// --- 4. Neutrinos: lightest from the horizon, the frozen ratio, one gap
const R=33.361; for(const d21 of [7.41e-5,7.49e-5,7.53e-5]){const m2=sqrt(m1*m1+d21), m3=sqrt(m1*m1+R*d21);
  console.log('d21',d21,'m =',(m1*1e3).toFixed(2),(m2*1e3).toFixed(2),(m3*1e3).toFixed(2),'sum',((m1+m2+m3)*1e3).toFixed(2),'meV');}
// what one number is owed: the second mass over the first
console.log('m2/m1 needed', (sqrt(m1*m1+7.49e-5)/m1).toFixed(3),' m3/m1', (sqrt(m1*m1+R*7.49e-5)/m1).toFixed(2));
// --- 5. Matter and dark matter
const Ob=0.02237, Oc=0.1200, eOb=0.00015, eOc=0.0012; const r=Oc/Ob, er=r*sqrt((eOb/Ob)**2+(eOc/Oc)**2);
console.log('dark/baryon measured',r.toFixed(3),'+-',er.toFixed(3),'; equal-number mass',(r*0.93827).toFixed(3),'GeV; two unread copies, mass each',(r*0.93827/2).toFixed(3),'GeV');
console.log('matter share 1-(n/N)^2 =',(1-0.685).toFixed(3));
