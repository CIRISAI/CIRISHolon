// N = 1 free walk on the committed walker kernel (contact off), even class, start at class site 0
// with sigma_x = +1 or -1; prints the y1 mode of the sigma_x density and of the density, cos and sin parts.
import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
for (const L of [8, 12]) {
  const S = L/2, V = S**3, k = 2*Math.PI/S;
  const out = {};
  for (const sgn of [+1, -1]) {
    const w = await walkers({N:1, L, workers:1, theta:0, evenSector:true});
    const x = w.state; x.fill(0); x[0] = Math.SQRT1_2; x[2] = sgn*Math.SQRT1_2; // (1, +-1)/sqrt2 at site 0
    const rows = [];
    for (let t = 1; t <= 12; t++) {
      await w.beat();
      const y = w.state; let cx=0, sx=0, cn=0, sn=0, cz1=0, sz1=0, sxx=0;
      for (let i = 0; i < V; i++) {
        const ux = i % S, uy = Math.floor(i/S) % S, uz = Math.floor(i/(S*S));
        const a0r=y[4*i], a0i=y[4*i+1], a1r=y[4*i+2], a1i=y[4*i+3];
        const rx = 2*(a0r*a1r + a0i*a1i), rn = a0r*a0r+a0i*a0i+a1r*a1r+a1i*a1i;
        cx += rx*Math.cos(k*uy); sx += rx*Math.sin(k*uy);
        cn += rn*Math.cos(k*uy); sn += rn*Math.sin(k*uy);
        sz1 += rx*Math.sin(k*uz); sxx += rx*Math.sin(k*ux);
      }
      rows.push({t, cx, sx, cn, sn, sz1, sxx});
    }
    out[sgn] = rows; await w.close();
  }
  let maxSy = 0, maxSz = 0, maxSxDiff = 0, maxSxPlus = 0, minCx = Infinity;
  for (let t = 0; t < 12; t++) {
    const p = out[1][t], m = out[-1][t];
    maxSy = Math.max(maxSy, Math.abs(p.sx), Math.abs(m.sx), Math.abs(p.sn), Math.abs(m.sn));
    maxSz = Math.max(maxSz, Math.abs(p.sz1), Math.abs(m.sz1));
    maxSxDiff = Math.max(maxSxDiff, Math.abs((p.sxx - m.sxx)/2));
    maxSxPlus = Math.max(maxSxPlus, Math.abs(p.sxx));
    minCx = Math.min(minCx, Math.abs((p.cx - m.cx)/2));
  }
  console.log(`L=${L} (S=${S}), beats 1..12: max |sine part| of y1 (sigma_x density and density, both starts) ${maxSy.toExponential(3)}; of z1 ${maxSz.toExponential(3)}; x1 sine of the (+,-) difference ${maxSxDiff.toExponential(3)}; x1 sine on the + start alone ${maxSxPlus.toExponential(3)}; smallest |cos part| of y1 of the difference ${minCx.toExponential(3)}`);
  console.log('  y1 cos part of the (+,-) half-difference, beats 1..12:', out[1].map((p,t)=>((p.cx-out[-1][t].cx)/2).toFixed(6)).join(' '));
}
