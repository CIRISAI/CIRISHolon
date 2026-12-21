// SPEC_READER Amendment 1 (baa0639e) copy of k5_tiers.mjs: its three constants (n*nu one beat and stationary, n*mfp) replaced by out_k4_places_amend.txt values.
// k5: integer tiers. nu_phys(j,n) = (A/n) * 3^j * cell^2/frame; density n at which tier j reads water's nu.
const CELL=1.794e-35, FRAME=5.98e-44, NUW=1.003e-6, CW=1482, CS=0.25690;
for(const [name,A] of [['one beat',2.4212],['stationary',2.0698]]){
  console.log(name,'n*nu =',A,'cells^-1 frame^-1');
  for(let j=36;j<=44;j++){ const s=3**j, unit=s*CELL*CELL/FRAME, n=A*unit/NUW;
    console.log(`  tier ${j}: cell ${(s*CELL).toExponential(3)} m, frame ${(s*FRAME).toExponential(3)} s, n for nu_water = ${n.toPrecision(4)} per cell${n>3?'  (above the cell\'s three)':''}; mean free path there ${(20.899/n*s*CELL).toExponential(3)} m; walkers per m^3 ${(n/(s*CELL)**3).toExponential(3)}`); }
}
console.log('water: 3.34e28 molecules per m^3 (998 kg/m^3, 18.015 g/mol):',(998/0.018015*6.02214076e23).toExponential(4));
console.log('sound-like speed at every tier:',(CS*CELL/FRAME).toExponential(4),'m/s; water',CW,'m/s; ratio',(CS*CELL/FRAME/CW).toFixed(0));
