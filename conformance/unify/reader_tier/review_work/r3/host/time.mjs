// Cost of one echo run (both reversed, every chi, 1 beat) through walkers.mjs, at a non-staked angle.
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/';
const {walkers}=await import(K+'engine/kernel/walkers.mjs');
const {setInit,currents,modes,chiBasis}=await import(K+'conformance/unify/reader_explore/shear-exact/shear.mjs');
const N=2, L=+process.argv[2], th=Math.PI/2400, S=L/2, V=S**3, nchi=2*V;
const on=await walkers({N,L,evenSector:true,theta:th,q:-1/3}), off=await walkers({N,L,evenSector:true,theta:0});
const t0=process.hrtime.bigint(); let beats=0, tb=0n, tr=0n;
for(let k=0;k<nchi;k++){const chi=chiBasis(N,V,k);for(const sign of [1,-1]){
  setInit(on,N,V,sign,chi); const a=process.hrtime.bigint(); await on.beat(); off.state.set(on.state); await off.beat(true); const b=process.hrtime.bigint(); tb+=b-a;
  modes(currents(off,N,V,[0]).G[0],S); tr+=process.hrtime.bigint()-b; beats+=2;}}
const sec=Number(process.hrtime.bigint()-t0)/1e9;
console.log(`L=${L} V=${V} chi=${nchi} total ${sec.toFixed(2)} s, beats ${(Number(tb)/1e9).toFixed(2)} s, reads ${(Number(tr)/1e9).toFixed(2)} s, per beat ${(Number(tb)/1e9/beats*1e3).toFixed(3)} ms`);
await on.close(); await off.close();
