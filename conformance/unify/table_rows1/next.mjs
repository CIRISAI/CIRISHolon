// With dark matter locked at 16/3: what follows. Node only.
const pi=Math.PI, sqrt=Math.sqrt, ln=Math.log;
const eta=6.10e-10, Obh2_eta=3.6594e7*eta;            // Omega_b h^2 = 3.6594e7 eta at T0 = 2.7255 K
const r=16/3, Orh2=4.184e-5;
const Omh2=(1+r)*Obh2_eta, Och2=r*Obh2_eta;
console.log('from eta alone: Omega_b h^2',Obh2_eta.toFixed(5),' Omega_c h^2',Och2.toFixed(5),' Omega_m h^2',Omh2.toFixed(5),' 1+z_eq',(Omh2/Orh2).toFixed(0));
console.log('measured (Planck 2018): 0.02237(15), 0.1200(12), 0.1430(11), 3402(26); with BAO Omega_c h^2 0.11933(91)');
console.log('from measured Omega_b h^2 0.02242 (with BAO): Omega_c h^2 =',(r*0.02242).toFixed(5),' pull',((r*0.02242-0.11933)/0.00091).toFixed(2));
// the dark-energy chain: rho_Lambda^(1/4) = v_u^2 / M with M the meeting scale from the two couplings
const m1ref=2.2404e-3, OLh2ref=0.685*0.674**2;         // eV ; reference
for(const MU of [1.353e16,1.494e16]){const m1=174.10**2/MU*1e9; const OLh2=OLh2ref*(m1/m1ref)**4; const h2=OLh2+Omh2+Orh2;
  console.log('M',MU.toExponential(3),' m1',(m1*1e3).toFixed(3),'meV  h',sqrt(h2).toFixed(3),' Omega_Lambda',(OLh2/h2).toFixed(3),' Omega_m',(Omh2/h2).toFixed(3));}
// shares in nineteenths, today
console.log('13/19',(13/19).toFixed(4),' 6/19',(6/19).toFixed(4),' 18/361',(18/361).toFixed(4),' 96/361',(96/361).toFixed(4),' ; measured Omega_Lambda 0.6847(73), Omega_m 0.3153(73), Omega_b 0.0493(6), Omega_c 0.2645(57)');
// sharing of an excess over the sixteen
console.log('B share of B-L over the sixteen: sum B^2 / sum (B-L)^2 =',((12/9)/(16/3)).toFixed(4),' (Standard Model 28/79 =',(28/79).toFixed(4),', two doublets 8/23 =',(8/23).toFixed(4)+')');
