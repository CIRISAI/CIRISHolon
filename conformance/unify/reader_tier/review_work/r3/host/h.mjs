// R3 review scratch host: the committed walker kernel, single thread, with switches for plants.
// Stage order copied from engine/kernel/walkers.mjs (execute/prepare); nothing here is in the repository.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/';
const {basis}=await import(K+'collective_spin.mjs');
const {layout}=await import(K+'walkers.mjs');
const control=0xa00000, scratch=control+4096, tables=control+16384, groups=0xe00000;
function block(w,memory,n,theta,q){const d=2**n,matrix=new Float64Array(2*d*d);const z=new Float64Array(memory.buffer,w.local_ptr(),2);
  for(const {j,m,v} of basis(n)){z.set([1,0]);if(w.local_contact(n,j,m,theta,q,1))throw new RangeError('angle');
    for(let i=0;i<d;i++)for(let k=0;k<d;k++){const [a,b]=v[i],[c,e]=v[k];const r=a*c+b*e,s=b*c-a*e,p=2*(i*d+k);matrix[p]+=z[0]*r-z[1]*s;matrix[p+1]+=z[0]*s+z[1]*r;}}
  return matrix;}
function prepare(w,memory,N,V,count,theta,q){const words=new Uint32Array(memory.buffer),coeff=new Float64Array(memory.buffer);const lanes=2**N;let p=tables+512;const matrices=new Map();
  for(let mask=1;mask<lanes;mask++){const bits=[];for(let i=0;i<N;i++)if(mask&(1<<i))bits.push(i);const n=bits.length;if(n<2)continue;
    if(!matrices.has(n))matrices.set(n,block(w,memory,n,theta,q));const M=matrices.get(n),d=2**n;
    const deposit=Array.from({length:d},(_,x)=>bits.reduce((y,b,i)=>y|(((x>>i)&1)<<b),0));
    for(let inv=0;inv<=1;inv++){words[(tables+256*inv)/4+mask]=p;words[p/4]=32*d;p+=16;
      for(let lane=0;lane<lanes;lane++){const i=deposit.indexOf(lane&mask);for(let j=0;j<d;j++,p+=32){words[p/4]=16*((lane&~mask)|deposit[j]);const k=2*(inv?j*d+i:i*d+j);coeff[p/8+2]=M[k];coeff[p/8+3]=inv?-M[k+1]:M[k+1];}}}}
  const pos=new Uint32Array(N);
  for(let i=0;i<count;i++){let x=i,packed=0,seen=0;for(let j=0;j<N;j++){pos[j]=x%V;x=Math.floor(x/V);}
    for(let j=0;j<N;j++){if(seen&(1<<j))continue;let mask=0;for(let k=j;k<N;k++)if(pos[j]===pos[k]){mask|=1<<(N-1-k);seen|=1<<k;}if(mask&(mask-1))packed=(packed<<8)|mask;}
    words[groups/4+i]=packed;}}
export async function host({N,L,theta=Math.PI/24,q=-1/3,evenSector=true,relative=false,memoryMiB=1024,wasm=K+'kernel_walkers_simd.wasm'}){
  const {side,V,count,bytes,start,size,pages}=layout(N,L,evenSector,{relative,memoryMiB});
  const binary=readFileSync(wasm);
  if(createHash('sha256').update(binary).digest('hex')!=='474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583') throw new Error('walker kernel digest mismatch');
  const memory=new WebAssembly.Memory({initial:pages,maximum:pages,shared:true});
  const w=new WebAssembly.Instance(new WebAssembly.Module(binary),{env:{memory}}).exports;
  if(theta!==0) prepare(w,memory,N,V,count,theta,q);
  let src=start,dst=start+size;
  // opts: inv, only (Set of walkers shifted), pair (1=PAIR_B,0=PAIR_A), skipPulse (step whose pulse is left out),
  //       pulseBefore (pulse taken before the hop it follows), noHops, wrongWeight {walker,step}
  function beat(o={}){const inv=!!o.inv,pair=o.pair??1;const parity=[0,0,0];
    const collide=()=>{if(theta!==0&&N>1)w.nw_collide(src,0,count,bytes,groups,tables+(inv?256:0),scratch);};
    if(o.noHops){collide();return;}
    for(let h=0;h<15;h++){const step=inv?14-h:h,f=Math.floor(step/5),r=step%5;const a=(f+Math.min(r,4-r))%3;
      const weight=r===2?2:1;const lo=evenSector?(weight===2?1:parity[a]):weight;const hi=evenSector?(weight===2?1:1-parity[a]):weight;parity[a]^=weight%2;
      let hit=w.rs_hit(pair,step);if(o.skipPulse===step)hit=0;
      const pre=(inv&&hit)||(!inv&&hit&&o.pulseBefore);
      if(pre)collide();
      for(let t=0;t<N;t++){const j=inv?N-1-t:t;if(o.only&&!o.only.has(j))continue;const anchor=relative&&j===N-1;
        let LO=lo,HI=hi;if(o.wrongWeight&&o.wrongWeight.walker===j&&o.wrongWeight.step===step){LO=lo+1;HI=hi+1;}
        w.nw_shift(src,dst,0,count,(anchor?1:V**j)*side**a,side,a,LO,HI,inv?1:0,bytes,16<<(N-1-j),anchor?N:0,0);[src,dst]=[dst,src];}
      if(!inv&&hit&&!o.pulseBefore)collide();}}
  return {get state(){return new Float64Array(memory.buffer,src,size/8);},beat,collide:(inv=false)=>{if(theta!==0&&N>1)w.nw_collide(src,0,count,bytes,groups,tables+(inv?256:0),scratch);},side,V,count,bytes,size};
}
