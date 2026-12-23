const cell = 1.794161e-35, frame = 5.984677e-44, c = cell/frame;
const l3 = x => Math.log(x)/Math.log(3);
const out = (k, v) => console.log(k.padEnd(48), typeof v === 'number' ? v.toPrecision(6) : v);
out('cell/frame (m/s)', c);
const bond = 0.957e-10; const bc = bond/cell;
out('bond_cells', bc); out('log3 bond_cells', l3(bc)); out('bond frame s', bc*frame);
out('3^52 cells in m', Math.pow(3,52)*cell);
for (const [k,t] of [['2.5 fs',2.5e-15],['9.12 fs',9.12e-15],['20.9 fs',20.9e-15],['535 fs',535e-15],['834 fs',834e-15],['1 ps',1e-12],['17.5 ps',17.5e-12]]) out('tier by time '+k, l3(t/frame));
out('O-H stretch frames', 9.12e-15/frame);
out('c/1497', c/1497); out('log3(c/1497)', l3(c/1497));
out('c/1482', c/1482);
for (const [k,l] of [['1.2 A',1.2e-10],['1.8 A',1.8e-10],['6.768e-10 m',6.768e-10],['3.1 A',3.1e-10],['8.46e-11',8.46e-11],['2.54e-10',2.54e-10]]) out('tier by length '+k, l3(l/cell));
out('7.707e7/1482', 7.707e7/1482);
out('1.002e-3/4.4e-4', 1.002e-3/4.4e-4);
out('1.00e-3/4.4e-4', 1.00e-3/4.4e-4);
out('2pi/18.631', 2*Math.PI/18.631);
out('8000/144', 8000/144); out('67000/144', 67000/144);
out('27 cells m', 27*cell);
out('3^52 frames s', Math.pow(3,52)*frame);
// ell_nu from SEAM: nu = 3.9..5.0e-7 over c_s 2800..3300
out('nu 3.9e-7/3300', 3.9e-7/3300); out('nu 5.0e-7/2800', 5.0e-7/2800);
// nu from eta: eta/rho
out('4.4e-4/998', 4.4e-4/998);
// Planck-cell alternative
const pc = 1.616255e-35; out('log3 bond/planck', l3(bond/pc));
