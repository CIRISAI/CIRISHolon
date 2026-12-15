// Spectator momenta are unordered. The tag momentum is always minus their
// sum. One edge transfers any nonzero group element between two labels.
const order=(x,y)=>x-y;
function sum(a,b,S) {
  let k=0;
  for(let stride=1;stride<S**3;stride*=S)
    k+=stride*((Math.floor(a/stride)+Math.floor(b/stride))%S);
  return k;
}

// Multiplicity of this momentum configuration in the labelled basis.
// Spin norms will be bounded before taking this permutation quotient.
function orbit(n,p) {
  let value=1,run=0;
  for(let i=0;i<p.length;i++) {
    run=i&&p[i]===p[i-1]?run+1:1;
    value*=(n-i)/run;
  }
  return value;
}

function nextLayer(front,seen,n,S,q,minus) {
  const V=S**3, next=[], dest=new Map(), links=[];
  for(const [i,p] of front.entries()) {
    const counts=new Map();
    if(n>p.length) counts.set(0,n-p.length);
    for(const a of p) counts.set(a,(counts.get(a)??0)+1);
    const src=orbit(n,p), edges=new Map();
    function emit(rest,a,b,factor) {
      const y=rest.slice();
      if(a) y.push(a);
      if(b) y.push(b);
      y.sort(order);
      const id=y.join(',');
      if(seen.has(id)) return;
      if(!dest.has(id)) { dest.set(id,next.length); next.push(y); }
      const j=dest.get(id);
      edges.set(j,(edges.get(j)??0)+factor);
    }
    for(const [a,na] of counts) {
      const rest=p.slice();
      if(a) rest.splice(rest.indexOf(a),1);
      // The tag can absorb the opposite kick at every momentum.
      for(let k=0;k<V;k++) if(k!==a) emit(rest,k,0,na*(1+Math.abs(q)));
      for(const [b,nb] of counts) {
        if(b<a) continue;
        const pairs=a===b?na*(na-1)/2:na*nb;
        if(!pairs) continue;
        const other=rest.slice();
        if(b) other.splice(other.indexOf(b),1);
        for(let k=1;k<V;k++) emit(other,sum(a,k,S),sum(b,minus[k],S),pairs*Math.abs(q));
      }
    }
    for(const [j,f] of edges) links.push([i,j,f*Math.sqrt(src/orbit(n,next[j]))/V]);
  }
  // Weighted row sums of M^T M give upper bounds, not power-method
  // estimates of its leading eigenvalue. Any strictly positive x works.
  const x=new Float64Array(front.length).fill(1), y=new Float64Array(next.length), z=x.slice();
  let upper=Infinity;
  for(let step=0;step<6;step++) {
    y.fill(0); z.fill(0);
    for(const [i,j,w] of links) y[j]+=w*x[i];
    for(const [i,j,w] of links) z[i]+=w*y[j];
    let ratio=0;
    for(let i=0;i<x.length;i++) ratio=Math.max(ratio,z[i]/x[i]);
    upper=Math.min(upper,ratio);
    for(let i=0;i<x.length;i++) x[i]=Math.max(1e-60,z[i]);
  }
  for(const id of dest.keys()) seen.add(id);
  return {next,norm:Math.sqrt(upper)};
}

// At most one transfer per generator factor. On the closed expectation
// contour an excursion past the cut has to traverse every edge twice.
export function returnBound(norms,T) {
  let bound=1;
  for(const [j,h] of norms.entries()) bound*=(2*T*h)**2/((2*j+1)*(2*j+2));
  return Math.min(2,bound);
}

// A repeated momentum of multiplicity m has m+1 symmetric spin states.
function size(n,level) {
  let dim=0,travelEdges=0,storedEdges=0;
  for(const p of level) {
    let block=2*(n-p.length+1);
    for(let start=0;start<p.length;) {
      let end=start+1;
      while(end<p.length&&p[end]===p[start]) end++;
      block*=end-start+1;
      start=end;
    }
    dim+=block;
    travelEdges+=block*2**(p.length+1);
    storedEdges+=block/(n-p.length+1)*2**(p.length+1);
  }
  return {orbits:level.length,dim,travelEdges,storedEdges};
}

function graph(n,S,depth,q,preflight) {
  const V=S**3, root=[[]], seen=new Set(['']), levels=[root], norms=[];
  const sizes=[size(n,root)];
  let dim=0,edges=0;
  const minus=Array.from({length:V},(_,k)=>{
    let p=0;
    for(let stride=1;stride<V;stride*=S) p+=stride*((S-Math.floor(k/stride)%S)%S);
    return p;
  });
  for(let d=0;d<=depth;d++) {
    dim+=sizes[d].dim; edges+=sizes[d].storedEdges;
    if(preflight&&(dim>200000||edges>2000000)) throw new RangeError('pair basis exceeds construction budget');
    if(d===n) break;
    const front=levels[d];
    if(front.length*V*(1+2*d)**2>4000000) throw new RangeError('pair boundary exceeds construction budget');
    const {next,norm}=nextLayer(front,seen,n,S,q,minus);
    if(!next.length) break;
    sizes.push(size(n,next));
    norms.push(norm);
    if(d<depth) levels.push(next);
  }
  return {levels,norms,sizes};
}

export function pairSizes(N,L,depth) {
  if(!Number.isInteger(N)||N<1||N>192||!Number.isInteger(L)||L%2||L<2||L>48||
      !Number.isInteger(depth)||depth<0||depth>191) throw new RangeError('invalid pair profile');
  return graph(N-1,L/2,Math.max(0,depth-1),-1/3,false).sizes.slice(0,depth+1);
}

export function pairBasis(n,S,depth,q) {
  const {levels,norms}=graph(n,S,depth,q,true);
  const states=[], ids=new Map();
  for(const [layer,level] of levels.entries()) for(const p of level) {
    const modes=[];
    // Repeated momenta use nondecreasing spin indices, including k=-k.
    function spins(i) {
      if(i<p.length) {
        const first=i&&p[i]===p[i-1]?modes[i-1]&1:0;
        for(let s=first;s<2;s++) { modes.push(2*p[i]+s); spins(i+1); modes.pop(); }
        return;
      }
      const count=n-p.length+1;
      for(let down=0;down<count;down++) {
        ids.set(`${down}:${modes.join(',')}`,states.length);
        states.push({down,modes:modes.slice(),layer});
      }
    }
    spins(0);
  }
  return {states,ids,norms,levels:levels.map(l=>l.length)};
}
