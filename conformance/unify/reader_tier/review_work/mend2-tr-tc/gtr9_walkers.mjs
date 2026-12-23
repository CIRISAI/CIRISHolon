// G-TR9 made through walkers.mjs as committed: one collide() on a held pair (both walkers at class site 0,
// every hop left out), N = 2, even class, L = 4, partner spin mixed (up and down along z), tagged spin +-u.
// Off every staked point: travel 0, L = 4. Compares the one-pulse keep with section 6's closed form.
import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
const N=2, L=4, lanes=4, th=Math.PI/24, c2=Math.cos(th/2)**2;
const keep=q=>c2/3+(2/3)*(c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q));
const s3=1/Math.sqrt(3);
// expectation of sigma.u on walker j in tuple 0 (lanes 0..3), u = [ux,uy,uz]
function su(v,j,u){ const bit=1<<(N-1-j); let x=0,y=0,z=0;
  for(let s=0;s<lanes;s++){ if(s&bit) continue; const ar=v[2*s],ai=v[2*s+1],br=v[2*(s|bit)],bi=v[2*(s|bit)+1];
    x+=2*(ar*br+ai*bi); y+=2*(ar*bi-ai*br); z+=ar*ar+ai*ai-br*br-bi*bi; }
  return u[0]*x+u[1]*y+u[2]*z; }
// spinor (a_up, a_down) with sigma.u = sign
function spinor(u,sign){ const [ux,uy,uz]=u; // eigenvector of u.sigma
  const ct=uz, st=Math.hypot(ux,uy), ph=Math.atan2(uy,ux);
  const b=Math.acos(ct)/2;
  return sign>0 ? [[Math.cos(b),0],[Math.sin(b)*Math.cos(ph),Math.sin(b)*Math.sin(ph)]]
                : [[Math.sin(b),0],[-Math.cos(b)*Math.cos(ph),-Math.cos(b)*Math.sin(ph)]]; }
const cases=[['x',-1/3,[1,0,0],keep(-1/3)],['x',0,[1,0,0],keep(0)],['x',1/3,[1,0,0],keep(1/3)],['x',2/3,[1,0,0],keep(2/3)],['n',-1/3,[s3,s3,s3],c2]];
for(const [ax,q,u,ref] of cases){
  const w=await walkers({N,L,evenSector:true,q});
  let self=0;
  for(const s1 of [0,1]) for(const sign of [1,-1]){
    const v=w.state; v.fill(0); const sp=spinor(u,sign);
    for(const s0 of [0,1]){ const lane=(s0<<1)|s1; v[2*lane]=sp[s0][0]; v[2*lane+1]=sp[s0][1]; }
    await w.collide();
    self+=0.25*sign*su(w.state,0,u);
  }
  console.log(`axis ${ax} q ${q.toFixed(4).padStart(7)}  kernel keep ${self.toFixed(13)}  closed form ${ref.toFixed(13)}  diff ${(self-ref).toExponential(2)}`);
  await w.close();
}
// the plant: q = -1/3 passed where q = 0 is asked
console.log('plant landing |keep(-1/3) - keep(0)| =',Math.abs(keep(-1/3)-keep(0)).toExponential(4));
