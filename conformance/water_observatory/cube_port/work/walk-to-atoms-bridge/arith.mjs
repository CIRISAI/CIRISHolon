// reader's arithmetic: walk units -> atomic scales. Inputs: record values only.
const ratio = 4*Math.sqrt(Math.LN2)/3;            // cell in Planck lengths (cell_length.rs:20)
const lP = 1.616255e-35, tP = 5.391247e-44;       // SOURCES1.md CODATA 2022
const MPl = 1.220890e19;                          // GeV
const me = 0.51099895069e-3, mp = 0.93827208943;  // GeV
const ainv = 137.035999177;
const cell = ratio*lP, frame = ratio*tP;
const f = (x)=>x.toExponential(4);
console.log('ratio', ratio, 'cell m', f(cell), 'frame s', f(frame));
// reversal periods: amplitude per Planck time m/MPl -> period MPl/m Planck times; in frames divide by ratio
const Ne_P = MPl/me, Np_P = MPl/mp;
console.log('electron period Planck times', f(Ne_P), 'frames', f(Ne_P/ratio));
console.log('proton period Planck times', f(Np_P), 'frames', f(Np_P/ratio));
console.log('ratio p/e', (mp/me).toFixed(3));
const Ne = Ne_P/ratio; // frames = reduced Compton wavelength in cells
// direct SI
const a0 = 5.29177210544e-11;
console.log('a0 cells (SI)', f(a0/cell), ' via Ne*ainv', f(Ne*ainv), ' Planck lengths', f(a0/lP));
const hbar_Eh = 2.4188843265864e-17; // s
console.log('atomic time unit frames', f(hbar_Eh/frame), ' via Ne*ainv^2', f(Ne*ainv*ainv));
const Ry_freq = 3.2898419602500e15; // Hz
console.log('Rydberg cycle s', f(1/Ry_freq), 'frames', f(1/Ry_freq/frame), ' 1/omega_R frames', f(1/(2*Math.PI*Ry_freq)/frame), ' via 2Ne ainv^2', f(2*Ne*ainv*ainv));
const A = 1e-10;
for (const [n,v] of [['O-H 0.9572 A',0.9572*A],['O-H STO-3G FCI 1.9435740105 bohr',1.9435740105*a0],['H2 STO-3G R_e 1.3887 bohr',1.3887*a0],['3.1 A',3.1*A],['1 A',A],['1 bohr',a0],['TIP3P slab 18.631 A',18.631*A],['element edge 6.2103 A',6.2103*A],['24 bohr cube',24*a0],['proton radius 0.8414 fm',0.8414e-15],['1 fm',1e-15]])
  console.log(n, 'cells', f(v/cell));
for (const [n,v] of [['1 fs',1e-15],['1 ps',1e-12],['2.5 fs TIP3P step',2.5e-15],['893.8 fs',893.8e-15],['33.35 ps',33.35e-12],['1 s',1],['1/60 s',1/60]])
  console.log(n, 'frames', f(v/frame), 'beats', f(v/frame/3), 'steps', f(v/frame*5));
// block tiers 3^j cells
const lg3 = (x)=>Math.log(x)/Math.log(3);
console.log('log3 a0 cells', lg3(a0/cell).toFixed(3), ' log3 3.1A', lg3(3.1*A/cell).toFixed(3), ' log3 OH', lg3(0.9572*A/cell).toFixed(3), 'log3 1cm', lg3(1e-2/cell).toFixed(3));
console.log('3^51', f(3**51), '3^52', f(3**52), '3^53', f(3**53));
// viscosity in walk units
const hbar = 1.054571817e-34, c = 299792458;
console.log('hbar/cell^3 Pa s', f(hbar/cell**3), ' eta 8.9e-4 ->', f(8.9e-4/(hbar/cell**3)), ' eta 4.4e-4 ->', f(4.4e-4/(hbar/cell**3)));
console.log('cell*c m2/s', f(cell*c), ' nu 1e-6 m2/s ->', f(1e-6/(cell*c)), 'cells^2/frame');
// thermal: kT at 300 K in frames^-1 ; hbar/kT
const kB = 1.380649e-23;
console.log('hbar/kT(300K) s', f(hbar/(kB*300)), 'frames', f(hbar/(kB*300)/frame));
// gravity weakness check
console.log('(mp/MPl)^2*137.036', f((mp/MPl)**2*ainv));
// OH stretch omega from SATURATION2 symmetric d2E/dr2? skip. water molecules per cell^3 at 0.0334/A^3
console.log('cells^3 per water molecule', f((1/0.0334)*A**3/cell**3));
// zoom z: log10 metres per pixel from -38 to 24; cell log10
console.log('log10 cell m', Math.log10(cell).toFixed(3), 'log10 a0', Math.log10(a0).toFixed(3), 'decades cell->a0', Math.log10(a0/cell).toFixed(3));
