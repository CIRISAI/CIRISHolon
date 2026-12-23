// Arithmetic on SPEC_S5 section 4's scene 2 geometry (the fence) under the plant "H charge read from the O row".
// Shifted-force Coulomb of section 3, RC = 6.0, COULOMB = 1389.354576; Math.sin/cos (not the host libm): a scale, not a pin.
const OH=0.9572, RC=6.0, C=1389.354576, rc2=RC*RC, ACCEL=100.0, mt=(15.9994+1.008)+1.008;
const th=(0.5*104.52)*Math.PI/180, sh=Math.sin(th), ch=Math.cos(th);
const mol=x=>[[x,9,0],[x+OH*sh,9,OH*ch],[x-OH*sh,9,OH*ch]];
const A=mol(7.2), B=mol(11.6);
function fx(q){ let F=0; for(let a=0;a<3;a++)for(let b=0;b<3;b++){ const d=[B[b][0]-A[a][0],B[b][1]-A[a][1],B[b][2]-A[a][2]];
  const r2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]; if(r2>=rc2) continue; const inv=1/Math.sqrt(r2);
  const qq=C*q[a]*q[b]; const k=qq*inv*(inv*inv-1/rc2); F+=k*d[0]; } return F; } // x force on B
const ok=[-0.834,0.417,0.417], plant=[-0.834,-0.834,-0.834];
for (const [name,q] of [['contract',ok],['plant',plant]]) { const F=fx(q); const a=ACCEL*F/mt; const t=24*0.0025;
  console.log(name, 'Fx on B', F.toFixed(2), 'kJ/mol/A; x shift in 24 steps at that force', (0.5*a*t*t).toFixed(3), 'A'); }
// Rigid translation along x only, leapfrog at dt = 0.0025, force recomputed each step (rotation ignored): a scale.
function run(q){ let xa=7.2, xb=11.6, va=0, vb=0; const dt=0.0025;
  for(let s=0;s<24;s++){ A.splice(0,3,...mol(xa)); B.splice(0,3,...mol(xb)); const F=fx(q);
    vb+=ACCEL*F/mt*dt; va-=ACCEL*F/mt*dt; xb+=vb*dt; xa+=va*dt; }
  return [xa,xb]; }
for (const [name,q] of [['contract',ok],['plant',plant]]) { const [xa,xb]=run(q);
  const E=18.630983/3; console.log(name,'after 24 steps: xA',xa.toFixed(3),'xB',xb.toFixed(3),'cells',Math.trunc(xa/E),Math.trunc(xb/E)); }
