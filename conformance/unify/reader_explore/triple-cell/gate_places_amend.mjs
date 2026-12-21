// Gate: the scratch host equals the committed host (uniform q, PAIR_B), and reverses.
import {walkers} from '../../../../engine/kernel/walkers.mjs';
import {host} from './tri_places_amend.mjs';
function rnd(seed) { let s=seed>>>0; return ()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296-0.5; }; }
async function cmp(label,opts,beats=2,extra={}) {
  const a=await walkers({...opts,...extra.ref}), b=await host({...opts,...extra.mine});
  const r=rnd(7), n=a.state.length; let norm=0;
  const init=new Float64Array(n); for(let i=0;i<n;i++) { init[i]=r(); norm+=init[i]**2; }
  for(let i=0;i<n;i++) init[i]/=Math.sqrt(norm);
  a.state.set(init); b.state.set(init);
  for(let t=0;t<beats;t++) { await a.beat(); await b.beat(); }
  let d=0, nn=0; const x=a.state, y=b.state; for(let i=0;i<n;i++) { d=Math.max(d,Math.abs(x[i]-y[i])); nn+=y[i]**2; }
  for(let t=0;t<beats;t++) await b.beat(true);
  let rev=0; const z=b.state; for(let i=0;i<n;i++) rev=Math.max(rev,Math.abs(z[i]-init[i]));
  console.log(label,'max|committed-scratch|',d.toExponential(2),'norm2',nn.toFixed(15),'reversal',rev.toExponential(2));
  await a.close(); await b.close();
}
await cmp('N=3 L=3 full',{N:3,L:3});
await cmp('N=3 L=12 even relative',{N:3,L:12,evenSector:true,relative:true});
await cmp('N=3 L=6 relative full',{N:3,L:6,relative:true});
await cmp('N=2 L=8 relative even',{N:2,L:8,evenSector:true,relative:true});
await cmp('N=3 L=3 full, link 0.3 on walker 0 axis 1',{N:3,L:3},2,{ref:{axis:1,source:0.3},mine:{links:[[0,0.3,0],[0,0,0],[0,0,0]]}});
await cmp('N=3 L=12 even relative 2 workers',{N:3,L:12,evenSector:true,relative:true,workers:2});
// plant: per-pair q differs from uniform
{
  const a=await host({N:3,L:3}), b=await host({N:3,L:3,qpair:(i,j)=>(i+j===1?2/3:-1/3)});
  const r=rnd(7), n=a.state.length; const init=new Float64Array(n); let norm=0; for(let i=0;i<n;i++) { init[i]=r(); norm+=init[i]**2; }
  for(let i=0;i<n;i++) init[i]/=Math.sqrt(norm);
  a.state.set(init); b.state.set(init); await a.beat(); await b.beat();
  let d=0, nb=0; const x=a.state, y=b.state; for(let i=0;i<n;i++) { d=Math.max(d,Math.abs(x[i]-y[i])); nb+=y[i]**2; }
  await b.beat(true); let rev=0; const z=b.state; for(let i=0;i<n;i++) rev=Math.max(rev,Math.abs(z[i]-init[i]));
  console.log('per-pair q (alike 2/3, unlike -1/3) against uniform: max diff',d.toExponential(2),'norm2',nb.toFixed(15),'reversal',rev.toExponential(2));
  await a.close(); await b.close();
}
