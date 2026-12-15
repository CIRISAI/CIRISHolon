// Occupation-space PAIR_B. The tag is distinct. Spectators occupy the
// symmetric subspace of the labelled tensor, not a change of statistics.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {response} from './clusters.mjs';
import {pairBasis,returnBound} from './pair_depth.mjs';

const binary=readFileSync(new URL('./kernel_collective_simd.wasm',import.meta.url));
if(createHash('sha256').update(binary).digest('hex')!=='5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd')
  throw new Error('collective kernel digest mismatch');
const module=new WebAssembly.Module(binary);
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const add=([a,b],[c,d])=>[a+c,b+d];
const scale=(s,[a,b])=>[s*a,s*b];
const conj=([a,b])=>[a,-b];
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
// Columns of the contact-axis spin basis, expressed in Cartesian lanes.
const U=[[[c,0],[-s,s]],[[s,s],[c,0]]];
const pauli=[[[0,0],[1,0],[1,0],[0,0]],[[0,0],[0,-1],[0,1],[0,0]],[[1,0],[0,0],[0,0],[-1,0]]];
const sigma=pauli.map(A=>Array.from({length:4},(_,i)=>A.reduce((sum,z,j)=>
  add(sum,mul(conj(U[j>>1][i>>1]),mul(z,U[j&1][i&1]))),[0,0])));

function rotation(axis,angle,weight=0) {
  const x=Math.cos(angle),y=Math.sin(angle);
  return sigma[axis].map((z,i)=>{
    const a=i===0||i===3?1:0;
    return [add([a*x,0],mul([0,y],z)),scale(weight,add([-a*y,0],mul([0,x],z)))];
  });
}

// A mode is 2*k+spin; k=0 is stored as two counts. Sorted repeated
// nonzero modes constitute a multiset. Tag momentum is minus their sum.
const key=(down,modes)=>`${down}:${modes.join(',')}`;
function basis(n,V,cap) {
  const states=[], ids=new Map();
  function visit(modes,start) {
    for(let down=0;down<=n-modes.length;down++) {
      ids.set(key(down,modes),states.length);
      states.push({down,modes});
    }
    if(modes.length<cap) for(let m=start;m<2*V;m++) visit([...modes,m],m);
  }
  visit([],2);
  return {states,ids};
}

function momentumSum(i,j,S) {
  let k=0;
  for(let stride=1;stride<S**3;stride*=S)
    k+=stride*((Math.floor(i/stride)+Math.floor(j/stride))%S);
  return k;
}

// Build B and B^T D, never the dense momentum scattering matrix B^T D B.
// Channels are residual occupations + pair momentum + ordered spin bits.
// At a spectator pair coincidence the singlet vanishes by exchange symmetry.
function contacts(states,n,S,q,omitExchange,decoupled) {
  const V=S**3, ids=new Map(), take=[],put=Array.from({length:2*states.length},()=>[]);
  function channel(id) {
    if(!ids.has(id)) { ids.set(id,take.length); take.push([]); }
    return ids.get(id);
  }
  for(const [index,{down,modes}] of states.entries()) {
    const count=new Map([[0,n-modes.length-down],[1,down]]);
    for(const m of modes) count.set(m,(count.get(m)??0)+1);
    const remaining=modes.slice();
    function remove(a) { if(a>=2) remaining.splice(remaining.indexOf(a),1); }
    function restore(a) { if(a>=2) remaining.push(a); }
    function rest(d) { return key(d,remaining.slice().sort((a,b)=>a-b)); }
    for(const [a,na] of count) if(na) {
      remove(a);
      const da=down-Number(a===1), residual=rest(da), spin=a&1;
      for(let tag=0;tag<2&&!decoupled;tag++) {
        const row=2*index+tag, h=channel(`t${residual}/${tag}${spin}`), f=Math.sqrt(na);
        take[h].push([row,f]);
        put[row].push([h,f*(tag===spin?q:0.5-q)/V]);
        if(tag!==spin&&!omitExchange)
          put[row].push([channel(`t${residual}/${spin}${tag}`),-0.5*f/V]);
      }
      for(const [b,nb] of count) {
        const left=nb-Number(a===b);
        if(!left) continue;
        remove(b);
        const pair=momentumSum(a>>1,b>>1,S), f=Math.sqrt(na*left);
        const id=`s${rest(da-Number(b===1))}/${pair}/${spin}${b&1}`;
        for(let tag=0;tag<2;tag++) {
          const row=2*index+tag, h=channel(id+tag);
          take[h].push([row,f]);
          put[row].push([h,f*q*(spin===(b&1)?1:-1)/(2*V)]);
        }
        restore(b);
      }
      restore(a);
    }
  }
  return {take,put};
}

// Apply the one-particle rotation to each occupied creation operator.
// sqrt((out+1)/in) is the normalized occupation ladder coefficient.
function travelRows(states,ids,S,a,w,axis,source,unit=Math.PI/S,total=0,blocks=false) {
  const rows=Array.from({length:2*states.length},()=>[]), stride=S**a;
  const wave=k=>unit*(Math.floor(k/stride)%S);
  const rotations=new Map();
  for(const [i,{down,modes}] of states.entries()) {
    if(blocks&&down) continue;
    let sum=0;
    const factors=modes.map((m,j)=>{
      const k=m>>1;
      sum+=wave(k);
      if(!rotations.has(k)) rotations.set(k,rotation(a,-w*wave(k)));
      return {m,inCount:1+j-modes.indexOf(m),R:rotations.get(k)};
    });
    const tag=rotation(a,w*(sum-total+(a===axis?source:0)),a===axis?w:0);
    const out=[];
    function emit(j,z) {
      if(j===modes.length) {
        const dest=ids.get(key(down,out.slice().sort((x,y)=>x-y)));
        for(let t=0;t<4;t++) rows[2*dest+(t>>1)].push([2*i+(t&1),...mul(z,tag[t][0]),...mul(z,tag[t][1])]);
        return;
      }
      const {m,inCount,R}=factors[j];
      for(let spin=0;spin<2;spin++) {
        const u=(m&~1)+spin, f=Math.sqrt((1+out.filter(v=>v===u).length)/inCount);
        out.push(u);
        emit(j+1,scale(f,mul(z,R[2*spin+(m&1)][0])));
        out.pop();
      }
    }
    emit(0,[1,0]);
  }
  return blocks?rows.filter(row=>row.length):rows;
}

function arena() {
  const memory=new WebAssembly.Memory({initial:1,maximum:16384,shared:true});
  const wasm=new WebAssembly.Instance(module,{env:{memory}}).exports;
  let top=64;
  function alloc(bytes) {
    const start=top;
    top+=Math.ceil(bytes/64)*64;
    if(top>2**30) throw new RangeError('collective tables exceed 1 GiB');
    if(top>memory.buffer.byteLength) memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536));
    return start;
  }
  function pack(rows,width) {
    const start=alloc((rows.length+1)*4),end=start+4*rows.length;
    let edge=alloc(rows.reduce((s,r)=>s+r.length*width,0));
    const i32=new Uint32Array(memory.buffer), f64=new Float64Array(memory.buffer);
    for(const [i,row] of rows.entries()) {
      i32[start/4+i]=edge;
      for(const entry of row) {
        i32[edge/4]=48*entry[0];
        for(let j=1;j<entry.length;j++) f64[edge/8+j]=entry[j];
        edge+=width;
      }
    }
    i32[end/4]=edge;
    return [start,end];
  }
  return {wasm,memory,alloc,pack};
}

// Conservative preflight including host-side construction work.
function dimensions(n,V,cap) {
  let arrangements=1,dim=0,edges=0;
  for(let r=0;r<=cap;r++) {
    if(r) arrangements*= (2*(V-1)+r-1)/r;
    const block=2*(n-r+1)*Math.round(arrangements);
    dim+=block; edges+=block*2**(r+1);
    if(dim>200000||edges>2000000) throw new RangeError('collective basis exceeds construction budget');
  }
  return dim;
}

// Unit-norm free hops (or normalized source insertions) preserve excitation
// count. For the two branches of a spin expectation joined at the Pauli
// insertion, bound the first discarded crossing over total length 2T.
// Polynomials store coefficients of t^k/k! so integrated convolution is
// a shift by one. See RCA_COLLECTIVE1_RESULTS.md for the block counts.
export function crossingBound(n,V,cap,q,T) {
  if(cap>=n||V===1||!T) return 0;
  const A=[],B=[], reach=[[1]];
  for(let j=0;j<=cap;j++) {
    const m=n-j;
    A[j]=Math.sqrt(m*(j+1))*((1+Math.abs(q))*Math.sqrt(V-1)+j*Math.abs(q)*Math.sqrt(V-2))/V;
    B[j]=Math.sqrt(m*(m-1)*(j+1)*(j+2)*(V-1))*Math.abs(q)/(2*V);
  }
  for(let j=1;j<=cap+1;j++) {
    const f=Array(j+1).fill(0);
    for(let d=1;d<=2;d++) {
      const i=j-d;
      if(i<0) continue;
      // At the cut j, both i->i+1 and i->i+2 can cross from i=j-1.
      const b=B[i]+(d===1?A[i]:0);
      reach[i].forEach((x,k)=>{ f[k+1]+=b*x; });
    }
    reach.push(f);
  }
  const powers=[1];
  for(let k=1;k<=2*cap+3;k++) powers.push(powers[k-1]*2*T/k);
  let error=0;
  for(let i=Math.max(0,cap-1);i<=cap;i++) for(let j=cap+1;j<=i+2;j++) {
    const b=j===i+1?A[i]:B[i];
    // For j=cap+2 the backward branch can enter from cap+1 as well:
    // use the larger tail >=cap+1 for either destination.
    reach[i].forEach((x,k)=>reach[cap+1].forEach((y,l)=>{error+=b*x*y*powers[k+l+1];}));
  }
  return Math.min(2,error);
}

export function collective(config) { return evolve(config); }

export function pairReturn({depth,...cfg}) {
  if(!Number.isInteger(depth)||depth<0||depth>191||cfg.rank!==undefined)
    throw new RangeError('specify transfer depth instead of excitation rank');
  return evolve({...cfg,rank:Math.min(191,2*depth)},{depth});
}

function evolve({N,L,rank,beats=1,axis=0,source=0,theta=Math.PI/24,q=-1/3,omitExchange=false},
    {full=false,decoupled=false,transverse=null,depth=null}={}) {
  if(!Number.isInteger(N)||N<1||N>192||!Number.isInteger(L)||L<2||L>48||L%2||
     !Number.isInteger(rank)||rank<0||rank>191||!Number.isInteger(beats)||beats<1||beats>256||
     ![0,1,2].includes(axis)||![source,theta,q].every(Number.isFinite)||Math.abs(source)>Math.PI||
     Math.abs(theta)>Math.PI/4||Math.abs(q)>1) throw new RangeError('invalid collective probe');
  const S=full?L:L/2,V=S**3,n=N-1,cap=V===1?0:Math.min(n,rank);
  const pairs=depth===null?null:pairBasis(n,S,depth,q);
  const dim=pairs?2*pairs.states.length:dimensions(n,V,cap);
  const unit=full?2*Math.PI/L:Math.PI/S;
  if(transverse!==null&&(!full||![0,1,2].includes(transverse)||transverse===axis||L<4||cap!==n||dim>60000))
    throw new RangeError('transverse probe requires complete full-momentum sectors, 4 <= L and dimension <= 60000');
  const {states,ids}=pairs??basis(n,V,cap);
  const {wasm,memory,alloc,pack}=arena();
  const {take,put}=contacts(states,n,S,q,omitExchange,decoupled);
  const B=pack(take,16),D=pack(put,16),tmp=alloc(48*take.length);
  const tagged=transverse===null?axis:-1;
  const repeats=pairs?states.filter(x=>x.down===0).map(x=>n-x.modes.length+1):null;
  const countsPtr=pairs?alloc(4*repeats.length):0;
  if(pairs) new Uint32Array(memory.buffer,countsPtr,repeats.length).set(repeats);
  const hops=Array.from({length:6},(_,j)=>{
    const rows=travelRows(states,ids,S,j%3,1+Math.floor(j/3),tagged,source,unit,0,!!pairs);
    if(pairs&&rows.length!==2*repeats.length) throw new Error('incomplete travel block');
    return pack(rows,40);
  });
  const sidebands=transverse===null?[]:[-1,1].map(sign=>({
    hops:hops.map((hop,j)=>j%3!==transverse?hop:pack(travelRows(states,ids,S,j%3,1+Math.floor(j/3),-1,0,unit,sign*unit),40)),
    ptr:alloc(48*dim),
  }));
  let src=alloc(48*dim),dst=alloc(48*dim);
  const view=ptr=>new Float64Array(memory.buffer,ptr,6*dim);
  const initial=view(src);
  let z=[c**n,0];
  for(let down=0;down<=n;down++) {
    for(let t=0;t<2;t++) initial.set(mul(z,conj(U[0][t])),6*(2*down+t));
    z=scale(Math.sqrt((n-down)/(down+1))/c,mul(z,conj(U[0][1])));
  }
  // Infinity norm of |B^T D| |B| bounds the Hermitian spectral norm.
  const counts=take.map(row=>row.reduce((s,e)=>s+Math.abs(e[1]),0));
  const h=put.reduce((m,row)=>Math.max(m,row.reduce((s,[j,f])=>s+Math.abs(f)*counts[j],0)),0);
  const slices=Math.max(1,Math.ceil(Math.abs(theta)*h)), x=Math.abs(theta)*h/slices;
  let degree=0, remainder=x;
  while(remainder>1e-18/slices) { degree++; remainder*=x/(degree+1); }
  function pulse() {
    for(let j=0;j<slices&&degree;j++) {
      let v=src;
      for(let k=degree;k>=1;k--) {
        wasm.contract(...B,v,tmp,0,0);
        wasm.contract(...D,tmp,dst,src,-theta/(k*slices));
        v=dst;
      }
      [src,dst]=[dst,src];
    }
  }
  const insert=transverse===null?null:linkInsertion(states,ids,n,L,axis,transverse,{wasm,alloc,memory});
  for(let step=0;step<15*beats;step++) {
    const r=step%5, a=(Math.floor(step/5)+Math.min(r,4-r))%3, w=r===2?2:1;
    const index=a+3*(w-1);
    if(pairs) wasm.travel_blocks(...hops[index],src,dst,a===tagged?w*w:0,countsPtr);
    else wasm.travel(...hops[index],src,dst,a===tagged?w*w:0);
    [src,dst]=[dst,src];
    for(const band of sidebands) {
      wasm.travel(...band.hops[index],band.ptr,dst,0);
      [band.ptr,dst]=[dst,band.ptr];
    }
    if(insert&&a===axis) insert(src,sidebands,w);
    if(r===2||r===3) {
      pulse();
      for(const band of sidebands) {
        [src,band.ptr]=[band.ptr,src];
        pulse();
        [src,band.ptr]=[band.ptr,src];
      }
    }
  }
  if(transverse!==null) {
    const y=view(src);
    let re=0,im=0,tangentNorm2=0;
    for(let i=0;i<y.length;i+=6) {
      re+=y[i]*y[i+4]+y[i+1]*y[i+5];
      im+=y[i]*y[i+5]-y[i+1]*y[i+4];
    }
    for(const band of sidebands) {
      const v=view(band.ptr);
      for(let i=0;i<v.length;i+=6) tangentNorm2+=v[i]**2+v[i+1]**2;
    }
    return {second:[re,im],tangentNorm2,normHessian:2*(re+tangentNorm2)};
  }
  if(full) return view(src).slice();
  const fields=Array.from({length:3},()=>new Float64Array(2*dim)), y=view(src);
  const mass=Array(cap+1).fill(0);
  for(const [i,{modes}] of states.entries()) for(let f=0;f<3;f++) {
    const p=12*i+2*f;
    for(let t=0;t<2;t++) {
      const [a,b]=add(mul(U[t][0],[y[p],y[p+1]]),mul(U[t][1],[y[p+6],y[p+7]]));
      fields[f].set([a,b],4*i+2*t);
      if(!f) mass[modes.length]+=a*a+b*b;
    }
  }
  const [state,tangent,hessian]=fields;
  const values=response({state,tangent,hessian},1,true);
  const steps=6*beats,T=steps*Math.abs(theta);
  const error=pairs?(pairs.norms.length<=depth?0:returnBound(pairs.norms,T)):crossingBound(n,V,cap,q,T);
  const trunc=Math.expm1(2*steps*slices*remainder);
  const bound=values.map((_,i)=>(error+trunc)*(12*beats)**Math.floor(i/3));
  const result={values,mass,bound,dim,degree,slices,MiB:memory.buffer.byteLength/2**20};
  if(pairs) Object.assign(result,{depth,levels:pairs.levels,norms:pairs.norms});
  return result;
}

// A cosine carries total momentum +/- one grid step. Only those two
// tangent blocks can return to the zero-momentum bra at second order.
function linkInsertion(states,ids,n,L,axis,transverse,{wasm,alloc,memory}) {
  const tapes=[L-1,1].map(shift=>{
    const edges=[];
    for(const [i,{modes,down}] of states.entries()) {
      for(let t=0;t<4;t++) edges.push([2*i+(t&1),2*i+(t>>1),...scale(0.5,sigma[axis][t])]);
      const count=new Map([[0,n-modes.length-down],[1,down]]);
      for(const u of modes) count.set(u,(count.get(u)??0)+1);
      for(const [u,num] of count) if(num) {
        const dest=momentumSum(u>>1,shift*L**transverse,L);
        for(let spin=0;spin<2;spin++) {
          const v=2*dest+spin, next=modes.slice();
          if(u>=2) next.splice(next.indexOf(u),1);
          if(v>=2) next.push(v);
          const j=ids.get(key(down-Number(u===1)+Number(v===1),next.sort((a,b)=>a-b)));
          const z=scale(0.5*Math.sqrt(num*(1+(count.get(v)??0))),sigma[axis][2*spin+(u&1)]);
          for(let tag=0;tag<2;tag++) edges.push([2*i+tag,2*j+tag,...z]);
        }
      }
    }
    const start=alloc(24*edges.length), words=new Uint32Array(memory.buffer), data=new Float64Array(memory.buffer);
    let p=start;
    for(const [i,j,x,y] of edges) {
      words[p/4]=48*i; words[p/4+1]=48*j;
      data[p/8+1]=x; data[p/8+2]=y; p+=24;
    }
    return [start,p];
  });
  return (src,bands,w)=>bands.forEach((b,i)=>wasm.insert(src,b.ptr,96*states.length,...tapes[i],w));
}

export function transverseReturn({N,L,axis=0,transverse=1,beats,theta,q}) {
  if(transverse===null) throw new RangeError('missing transverse axis');
  return evolve({N,L,rank:N-1,axis,beats,theta,q},{full:true,transverse});
}

// Evolve a reference with a decoupled, uniform up-spin label. Contracting
// with it projects out that label and leaves the independently evolved bath.
export function addedReturn({N,L,k,axis=2,beats,theta,q}) {
  if(!Number.isInteger(N)||N<1||!Number.isFinite(k)||Math.abs(k)>Math.PI) throw new RangeError('invalid insertion');
  const cfg={N:N+1,L,rank:N,axis,beats,theta,q};
  const x=evolve(cfg,{full:true,decoupled:true});
  const y=evolve({...cfg,source:-k},{full:true});
  let re=0,im=0;
  for(let i=0;i<x.length;i+=6) {
    re+=x[i]*y[i]+x[i+1]*y[i+1]; im+=x[i]*y[i+1]-x[i+1]*y[i];
  }
  return [re,im];
}
