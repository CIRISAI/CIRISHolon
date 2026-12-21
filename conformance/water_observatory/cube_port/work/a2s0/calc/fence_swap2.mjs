// As fence_swap.mjs, every step 41-56: the largest |x difference| of the oxygens between own and traded RELV, and the
// smallest margin of any oxygen to the cell faces in x (E = L/3) and of any site to the frame box (7.2, 9.0, 0.0, half 1.9)
// over steps 41-48, in both runs. Scale only.
const OH=0.9572, RC=6.0, C=1389.354576, rc2=RC*RC, ACCEL=100.0, mt=(15.9994+1.008)+1.008, E=18.630983/3, dt=0.0025;
const th=(0.5*104.52)*Math.PI/180, sh=Math.sin(th), ch=Math.cos(th);
const mol=x=>[[x,9,0],[x+OH*sh,9,OH*ch],[x-OH*sh,9,OH*ch]]; const q=[-0.834,0.417,0.417];
function fxB(xa,xb){ const A=mol(xa), B=mol(xb); let F=0; for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const d=[B[b][0]-A[a][0],B[b][1]-A[a][1],B[b][2]-A[a][2]]; const r2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]; if(r2>=rc2) continue;
  const inv=1/Math.sqrt(r2); F+=C*q[a]*q[b]*inv*(inv*inv-1/rc2)*d[0]; } return F; }
function run(trade){ let xa=7.2, xb=11.6, va=0, vb=0, relA=0, relB=0; const xs={};
  for(let s=1;s<=56;s++){
    if(s===33){ const vc=(va+vb)/2; relA=va-vc; relB=vb-vc; va=vc; vb=vc; }
    if(s===41){ if(trade){ va+=relB; vb+=relA; } else { va+=relA; vb+=relB; } }
    const coarse = s>=33 && s<=40; const F=fxB(xa,xb);
    if(!coarse){ vb+=ACCEL*F/mt*dt; va-=ACCEL*F/mt*dt; }
    xb+=vb*dt; xa+=va*dt; xs[s]=[xa,xb]; }
  return xs; }
const o=run(false), t=run(true); let dmax=0, mcell=1e9, mbox=1e9;
for(let s=40;s<=56;s++){ for(const r of [o,t]){ const [xa,xb]=r[s];
    mcell=Math.min(mcell, xa-E, 2*E-xa, xb-E, 2*E-xb);
    if(s<=48){ for(const p of mol(xa)) mbox=Math.min(mbox, 1.9-Math.abs(p[0]-7.2), 1.9-Math.abs(p[2]));
               for(const p of mol(xb)) mbox=Math.min(mbox, Math.abs(p[0]-7.2)-1.9); } }
  dmax=Math.max(dmax, Math.abs(o[s][0]-t[s][0]), Math.abs(o[s][1]-t[s][1])); }
console.log('largest x difference', dmax.toFixed(4), 'A; smallest cell margin', mcell.toFixed(4), 'A; smallest frame-box margin', mbox.toFixed(4), 'A');
