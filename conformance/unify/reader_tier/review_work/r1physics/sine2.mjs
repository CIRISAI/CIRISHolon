import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
for (const L of [8, 12]) {
  const S = L/2, V = S**3;
  const rows = {};
  for (const sgn of [+1, -1]) {
    const w = await walkers({N:1, L, workers:1, theta:0, evenSector:true});
    const x = w.state; x.fill(0); x[0] = Math.SQRT1_2; x[2] = sgn*Math.SQRT1_2;
    rows[sgn] = [];
    for (let t = 1; t <= 12; t++) {
      await w.beat(); const y = w.state; let cy1=0, cy2=0, sx1=0;
      for (let i = 0; i < V; i++) { const ux=i%S, uy=Math.floor(i/S)%S; const rx=2*(y[4*i]*y[4*i+2]+y[4*i+1]*y[4*i+3]);
        cy1 += rx*Math.cos(2*Math.PI*uy/S); cy2 += rx*Math.cos(4*Math.PI*uy/S); sx1 += rx*Math.sin(2*Math.PI*ux/S); }
      rows[sgn].push({cy1, cy2, sx1});
    }
    await w.close();
  }
  const d = rows[1].map((p,t)=>({y1:(p.cy1-rows[-1][t].cy1)/2, y2:(p.cy2-rows[-1][t].cy2)/2, sx1p:p.sx1}));
  console.log(`L=${L}: y1 cos (half-difference) beats 1..4: ${d.slice(0,4).map(r=>r.y1.toFixed(6)).join(' ')}; y2 cos: ${d.slice(0,4).map(r=>r.y2.toFixed(6)).join(' ')}; x1 sine on the + start: ${d.slice(0,4).map(r=>r.sx1p.toExponential(4)).join(' ')}`);
}
