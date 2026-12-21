// Scale only: fence5's schedule on SPEC_S5 scene 2, rigid translation along x, shifted-force Coulomb alone (RC 6.0),
// Math.sin/cos; steps 1-32 fine, 33-40 coarse (one velocity, internal forces cancel), refine at step 41 with each
// member's own RELV or with A's and B's traded, 41-56 fine. Prints the oxygens' x at closes 48 and 56.
const OH=0.9572, RC=6.0, C=1389.354576, rc2=RC*RC, ACCEL=100.0, mt=(15.9994+1.008)+1.008, E=18.630983/3, dt=0.0025;
const th=(0.5*104.52)*Math.PI/180, sh=Math.sin(th), ch=Math.cos(th);
const mol=x=>[[x,9,0],[x+OH*sh,9,OH*ch],[x-OH*sh,9,OH*ch]];
const q=[-0.834,0.417,0.417];
function fxB(xa,xb){ const A=mol(xa), B=mol(xb); let F=0; for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const d=[B[b][0]-A[a][0],B[b][1]-A[a][1],B[b][2]-A[a][2]]; const r2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]; if(r2>=rc2) continue;
  const inv=1/Math.sqrt(r2); F+=C*q[a]*q[b]*inv*(inv*inv-1/rc2)*d[0]; } return F; }
function run(trade){ let xa=7.2, xb=11.6, va=0, vb=0, relA=0, relB=0; const out={};
  for(let s=1;s<=56;s++){
    if(s===33){ const vc=(va+vb)/2; relA=va-vc; relB=vb-vc; va=vc; vb=vc; }
    if(s===41){ if(trade){ va+=relB; vb+=relA; } else { va+=relA; vb+=relB; } relA=relB=0; }
    const coarse = s>=33 && s<=40; const F=fxB(xa,xb);
    if(!coarse){ vb+=ACCEL*F/mt*dt; va-=ACCEL*F/mt*dt; }
    xb+=vb*dt; xa+=va*dt;
    if(s===32||s===48||s===56) out[s]=[xa,xb,va,vb]; }
  return out; }
for (const trade of [false,true]) { const o=run(trade);
  for (const s of [32,48,56]) { const [xa,xb,va,vb]=o[s];
    console.log(trade?'traded':'own   ', 'close', s, 'xA', xa.toFixed(4), 'xB', xb.toFixed(4), 'vA', va.toFixed(3), 'vB', vb.toFixed(3),
      'ix', Math.trunc(xa/E), Math.trunc(xb/E), 'margins', (xa-E).toFixed(3), (2*E-xb).toFixed(3)); } }
