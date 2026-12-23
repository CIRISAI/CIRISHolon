// G-TR5 / G-TC1 analogues: scratch host (no fault) against walkers.mjs beat(), byte for byte; then the plant.
import {host} from './h.mjs';
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/';
const {walkers}=await import(K+'walkers.mjs');
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
async function cmp(N,L,relative,init,label){
  const ref=await walkers({N,L,evenSector:true,relative});const h=await host({N,L,relative});const hp=await host({N,L,relative});
  init(ref.state);h.state.set(ref.state);hp.state.set(ref.state);
  await ref.beat();h.beat();hp.beat({pulseBefore:true});
  const a=new Uint8Array(ref.state.buffer,ref.state.byteOffset,ref.state.byteLength),b=new Uint8Array(h.state.buffer,h.state.byteOffset,h.state.byteLength),c=new Uint8Array(hp.state.buffer,hp.state.byteOffset,hp.state.byteLength);
  let d=0,dp=0,mx=0;for(let i=0;i<a.length;i++){if(a[i]!==b[i])d++;if(a[i]!==c[i])dp++;}
  for(let i=0;i<ref.state.length;i++)mx=Math.max(mx,Math.abs(ref.state[i]-hp.state[i]));
  console.log(`${label}: N=${N} L=${L} rel=${relative} differing bytes host ${d}; plant(pulse before hop) differing bytes ${dp}, largest component diff ${mx.toExponential(3)}`);
  await ref.close();}
const R=rng(7);
await cmp(2,8,false,u=>{for(let i=0;i<u.length;i++)u[i]=R()-0.5;let n=0;for(const x of u)n+=x*x;n=Math.sqrt(n);for(let i=0;i<u.length;i++)u[i]/=n;},'random state');
// localized start: walker 0 at site 0 (+x), walker 1 basis state chi=(site s, spin up) for a few s
for(const s of [0,1,5,21,42]){await cmp(2,8,false,u=>{u.fill(0);const V=64,lanes=4,r=Math.SQRT1_2;const p=s;/* tuple i = x0 + V*x1 */const base=2*lanes*(V*p);u[base+0]=r;u[base+2*2]=r;},`localized, partner at class site ${s} spin up`);}
const R3=rng(11);
await cmp(3,12,true,u=>{for(let i=0;i<u.length;i++)u[i]=R3()-0.5;let n=0;for(const x of u)n+=x*x;n=Math.sqrt(n);for(let i=0;i<u.length;i++)u[i]/=n;},'random state');
