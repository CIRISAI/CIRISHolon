// Whole resolved tiers at 1,000 and 4,000 px across 1 km: sites a side, memory, time, real-time drift.
// Constants: cell = 4 sqrt(ln 2)/3 Planck lengths (ClosedGroup.lean:363-369), Planck length/time CODATA 2018 (frame.rs:39-42).
const K = 4*Math.sqrt(Math.log(2))/3, LP = 1.616255e-35, TP = 5.391247e-44;
const CELL = K*LP, FRAME = K*TP, SITE = CELL/2;
const RATE = 2.3913e6/0.0984;          // prototype site-hops a second (gates_final.txt:15: side 54 stack, 15 hops, 98.4 ms)
const SITE_BYTES = 96, BUFS = 2;        // SPEC_READER.md:81 (12 f64), fields A and B
const EIG = 675.983/81;                 // eigenphase rate a tier frame, r per site of the tier below (proto_checks.out, 81 tier frames)
const S = 0.36**2*0.48**2 + 0.48**2*0.8**2 + 0.36**2*0.8**2; // direction (0.36,0.48,0.8)
const DRAWN = 1/60;
const f = (x,d=4)=>x.toExponential(d);
console.log(`S(0.36,0.48,0.8) = ${S.toFixed(5)}; 32 S = ${(32*S).toFixed(4)}; 36 S = ${(36*S).toFixed(4)}; run's rate ${EIG.toFixed(4)}`);
console.log(`prototype rate ${f(RATE)} site-hops/s`);
for (const [px, tiers] of [[1000,[73,74]],[4000,[72,73]]]) {
  const pix = 1000/px;
  for (const J of tiers) {
    const site = 3**J*SITE, cellJ = 3**J*CELL, frameJ = 3**J*FRAME;
    const across = 1000/site;                     // sites a side over 1 km
    const face = across**2, cube = across**3;
    const nPerDrawn = DRAWN/frameJ;
    const tFaceFrame = face*5/RATE, tCubeFrame = cube*5/RATE;
    const sBelow = 3**(J-1)*SITE;                 // site of the tier below
    // drift against the view one tier below: EIG r^3 per tier frame; against the walk itself (tier 0): 36 S (k cellJ/6)^3 ... = (S/6)(k cellJ)^3 per tier frame
    const lam1 = (lamDrift)=>0;
    const driftBelow = (lam)=>EIG*Math.pow(2*Math.PI*sBelow/lam,3)*nPerDrawn;
    const driftWalk  = (lam)=>(S/6)*Math.pow(2*Math.PI*cellJ/lam,3)*nPerDrawn;
    // wavelength at which the drift over one drawn frame is 1 rad
    const lamOneBelow = 1000*Math.cbrt(driftBelow(1000));
    const lamOneWalk  = 1000*Math.cbrt(driftWalk(1000));
    console.log(`${px} px (${pix.toFixed(3)} m a pixel), tier ${J}: site ${f(site)} m = ${(site/pix).toFixed(3)} px; cell ${f(cellJ)} m; frame ${f(frameJ)} s`);
    console.log(`   sites a side over 1 km ${across.toFixed(1)} (${(across/54).toFixed(2)} times side 54); face one site thick ${f(face)} sites, ${f(face*SITE_BYTES*BUFS)} B; cube ${f(cube)} sites, ${f(cube*SITE_BYTES*BUFS)} B`);
    console.log(`   one tier frame (5 hops) at the prototype rate: face ${f(tFaceFrame)} s, cube ${f(tCubeFrame)} s; tier frames in a 60-Hz drawn frame ${f(nPerDrawn)}; one drawn frame of real time: face ${f(tFaceFrame*nPerDrawn)} s (${f(tFaceFrame*nPerDrawn/86400)} days), cube ${f(tCubeFrame*nPerDrawn)} s (${f(tCubeFrame*nPerDrawn/3.15576e7)} years)`);
    console.log(`   drift over one drawn frame, 1 km wave: against the view one tier below ${f(driftBelow(1000))} rad, against the walk itself ${f(driftWalk(1000))} rad; 1 rad reached at wavelength ${lamOneBelow.toFixed(1)} m (below), ${lamOneWalk.toFixed(1)} m (walk)`);
  }
}
