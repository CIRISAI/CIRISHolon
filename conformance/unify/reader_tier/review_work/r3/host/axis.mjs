// AXIS plant (hops left out, six pulses on a held pair) and G-TR4's one-pulse keep, on the kernel's collide(), at L=4.
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/';
const {walkers}=await import(K+'engine/kernel/walkers.mjs');
const N=2, L=4, S=2, V=8, th=Math.PI/24, q=-1/3;
const w=await walkers({N,L,evenSector:true,theta:th,q});
const r3=1/Math.sqrt(3), c=Math.sqrt((1+r3)/2), s=Math.sqrt((1-r3)/4);
const spin={x:[[[Math.SQRT1_2,0],[Math.SQRT1_2,0]],[[Math.SQRT1_2,0],[-Math.SQRT1_2,0]]],
            n:[[[c,0],[s,s]],[[-s,s],[c,0]]]};
// lanes: lane = (s0<<1)|s1, bit set = down; tuple index i = x0 + V*x1; both at site 0 -> i = 0
function read(axis){const u=w.state;let tot=0;for(let i=0;i<V*V;i++){for(const s1 of [0,1]){const a=2*(4*i+(0<<1|s1)),b=2*(4*i+(1<<1|s1));
  const ar=u[a],ai=u[a+1],br=u[b],bi=u[b+1];const sx=2*(ar*br+ai*bi), sy=2*(ar*bi-ai*br), sz=ar*ar+ai*ai-br*br-bi*bi;
  tot+=axis==='x'?sx:(sx+sy+sz)*r3;}}return tot;}
for(const pulses of [1,6]){const keep={};
  for(const axis of ['x','n']){let e=0;
    for(const p1 of [0,1]) for(const sg of [0,1]){const u=w.state;u.fill(0);const sp=spin[axis][sg];
      for(const s0 of [0,1]){const lane=(s0<<1)|p1;u[2*lane]=sp[s0][0];u[2*lane+1]=sp[s0][1];}
      for(let k=0;k<pulses;k++) await w.collide();
      e+=0.5*(sg?-1:1)*read(axis)/2;}
    keep[axis]=e;}
  const lx=1-keep.x, ln=1-keep.n;
  console.log(`${pulses} pulse(s), held pair, partner spin mixed: keep x ${keep.x.toPrecision(13)}, keep n ${keep.n.toPrecision(13)}; loss x ${lx.toPrecision(8)}, loss n ${ln.toPrecision(8)}, ratio n/x ${(ln/lx).toPrecision(6)}`);}
await w.close();
