// W3 of q32 after 1 beat at L=8: relative coordinates (K = 0) against a localized start in full (even-class) coordinates.
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/';
const {walkers}=await import(K+'engine/kernel/walkers.mjs');
const N=3, L=8, V=(L/2)**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]]; const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const v=Array.from({length:8},(_,l)=>mul(mul(U[(l>>2)&1],U[(l>>1)&1]),U[l&1]));
for(const th of [Math.PI/24,0]){
  const r=await walkers({N,L,evenSector:true,relative:true,theta:th,q:-1/3}); r.state.fill(0); v.forEach(([a,b],l)=>{r.state[2*l]=a;r.state[2*l+1]=b;}); await r.beat();
  let wr=0; for(let l=0;l<16;l++) wr+=r.state[l]**2; await r.close();
  const f=await walkers({N,L,evenSector:true,relative:false,theta:th,q:-1/3}); f.state.fill(0); v.forEach(([a,b],l)=>{f.state[2*l]=a;f.state[2*l+1]=b;}); await f.beat();
  let wl=0; const y=f.state; for(let z=0;z<V;z++){const i=z+V*z+V*V*z; for(let l=0;l<16;l++) wl+=y[16*i+l]**2;} await f.close();
  console.log(`theta=${th.toFixed(6)}: W3 relative (K=0) ${wr.toPrecision(10)}; W3 localized start, full coordinates ${wl.toPrecision(10)}; ratio ${(wr/wl).toPrecision(6)}`);
}
