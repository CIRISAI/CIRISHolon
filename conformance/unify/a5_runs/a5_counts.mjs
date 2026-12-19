// Shared by a5_gates.mjs and a4a_profile.mjs: the harness's copy of pair_depth.mjs:1-70 and the count
// functions of conformance/unify/a5_runs/COUNTS.md (stake conformance/unify/A5_OMITTED_BOUND_STAKE.md, frozen d8136186).
// ---- The harness's copy of pair_depth.mjs:1-70. Identical to it except that nextLayer also
// returns its links, the vector after the six trials, and a count of destinations stored; and
// pairScale (1 in the copy; 1/2 in G-COPY's plant) multiplies the pair-edge weight |q|.
export const Q=-1/3;
const order=(x,y)=>x-y;
export function sum(a,b,S) {
  let k=0;
  for(let stride=1;stride<S**3;stride*=S)
    k+=stride*((Math.floor(a/stride)+Math.floor(b/stride))%S);
  return k;
}
export function orbit(n,p) {
  let value=1,run=0;
  for(let i=0;i<p.length;i++) {
    run=i&&p[i]===p[i-1]?run+1:1;
    value*=(n-i)/run;
  }
  return value;
}
export function nextLayer(front,seen,n,S,q,minus,pairScale=1,counter=null) {
  const V=S**3, next=[], dest=new Map(), links=[];
  for(const [i,p] of front.entries()) {
    const counts=new Map();
    if(n>p.length) counts.set(0,n-p.length);
    for(const a of p) counts.set(a,(counts.get(a)??0)+1);
    const src=orbit(n,p), edges=new Map();
    function emit(rest,a,b,factor) {
      if(counter) counter.emit++;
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
      for(let k=0;k<V;k++) if(k!==a) emit(rest,k,0,na*(1+Math.abs(q)));
      for(const [b,nb] of counts) {
        if(b<a) continue;
        const pairs=a===b?na*(na-1)/2:na*nb;
        if(!pairs) continue;
        const other=rest.slice();
        if(b) other.splice(other.indexOf(b),1);
        for(let k=1;k<V;k++) emit(other,sum(a,k,S),sum(b,minus[k],S),pairs*Math.abs(q)*pairScale);
      }
    }
    for(const [j,f] of edges) links.push([i,j,f*Math.sqrt(src/orbit(n,next[j]))/V]);
  }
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
  if(counter) counter.stored=Math.max(counter.stored,dest.size);
  return {next,norm:Math.sqrt(upper),links,x};
}
export const minusOf=S=>{
  const V=S**3;
  return Array.from({length:V},(_,k)=>{
    let p=0;
    for(let stride=1;stride<V;stride*=S) p+=stride*((S-Math.floor(k/stride)%S)%S);
    return p;
  });
};
// The layer walk of pair_depth.mjs graph(), guard of :113, no preflight; every admitted step.
export function walk(n,S,q,pairScale=1,maxStep=Infinity) {
  const V=S**3, minus=minusOf(S), seen=new Set(['']), levels=[[[]]], steps=[];
  for(let d=0;d<n&&d<=maxStep;d++) {
    const front=levels[d];
    if(front.length*V*(1+2*d)**2>4000000) break;
    const r=nextLayer(front,seen,n,S,q,minus,pairScale);
    if(!r.next.length) break;
    steps.push({j:d,...r,front:front.length});
    levels.push(r.next);
  }
  return {levels,steps};
}
// Row and column sums of the majorant from the links; lam_lo = ||M x|| / ||x|| for the
// vector x after the six trials (a lower bound on the norm at any count).
export function sums(step) {
  const col=new Float64Array(step.front), row=new Float64Array(step.next.length), Mx=new Float64Array(step.next.length);
  for(const [i,j,w] of step.links) { col[i]+=w; row[j]+=w; Mx[j]+=w*step.x[i]; }
  let a=0,b=0;
  for(const v of Mx) a+=v*v;
  for(const v of step.x) b+=v*v;
  return {col,row,maxCol:Math.max(...col),maxRow:Math.max(...row),lamLo:Math.sqrt(a/b)};
}

// ---- Count functions (COUNTS.md).
export function g(u,n,V,{one=false,noPair=false}={}) {
  const m=one?1:n;
  const tag=(1+Math.abs(Q))*Math.sqrt(u*m*V*(m+V));
  const pair=noPair?0:2*Math.abs(Q)*(m+V)*(m*(u-1)/2+m/Math.SQRT2);
  return tag+pair;
}
export const U=(j,n,V)=>Math.min(n,2*j+1,V);
export function K2(n,S,j,variant={},counter=null) {
  const V=S**3;
  if(counter) counter.terms+=2;
  const C=g(U(j,n,V),n,V,variant)/V, R=g(U(j+1,n,V),n,V,variant)/V;
  return {R,C,hhat:Math.sqrt(R*C)};
}
// K1: streamed column sums over every move of every orbit of layer j (nothing about y stored).
function countsOf(n,p) {
  const counts=new Map();
  if(n>p.length) counts.set(0,n-p.length);
  for(const a of p) counts.set(a,(counts.get(a)??0)+1);
  return counts;
}
export function K1col(n,S,p,minus,counter=null) {
  const V=S**3, counts=countsOf(n,p);
  // log m(p) - log m(y) from the change of counts: m = n!/prod c_v!.
  let total=0;
  for(const [a,na] of counts) {
    for(let k=0;k<V;k++) if(k!==a) {
      if(counter) counter.emit++;
      const ck=counts.get(k)??0;           // m(p)/m(y) = (c_k+1)/c_a
      total+=na*(1+Math.abs(Q))*Math.sqrt((ck+1)/na)/V;
    }
    for(const [b,nb] of counts) {
      if(b<a) continue;
      const pairs=a===b?na*(na-1)/2:na*nb;
      if(!pairs) continue;
      for(let k=1;k<V;k++) {
        if(counter) counter.emit++;
        const a2=sum(a,k,S), b2=sum(b,minus[k],S);
        // ratio m(p)/m(y) by applying the move to a copy of the touched counts
        const c=new Map();
        const get=v=>c.has(v)?c.get(v):(counts.get(v)??0);
        let ratio=1;
        for(const v of [a,b]) { const cv=get(v); ratio*=1/cv; c.set(v,cv-1); }       // m(y)/m(p) gains c_v
        for(const v of [a2,b2]) { const cv=get(v); ratio*=(cv+1); c.set(v,cv+1); }  // and loses (c_v+1)
        // ratio = m(p)/m(y)
        total+=pairs*Math.abs(Q)*Math.sqrt(ratio)/V;
      }
    }
  }
  return total;
}
export function K1(n,S,j,layer,variant={},counter=null) {
  const V=S**3, minus=minusOf(S);
  let C=0;
  for(const p of layer) C=Math.max(C,K1col(n,S,p,minus,counter));
  const R=g(U(j+1,n,V),n,V,variant)/V;
  return {R,C,hhat:Math.sqrt(R*C)};
}

// The layers and norms the copy enumerates under the guard; complete when the walk ended by itself.
export function walkLayers(n,S,q) {
  const V=S**3, minus=minusOf(S), seen=new Set(['']), levels=[[[]]], norms=[];
  let complete=false;
  for(let d=0;;d++) {
    if(d===n) { complete=true; break; }
    const front=levels[d];
    if(front.length*V*(1+2*d)**2>4000000) break;
    const r=nextLayer(front,seen,n,S,q,minus);
    if(!r.next.length) { complete=true; break; }
    norms.push(r.norm); levels.push(r.next);
  }
  return {levels,norms,complete};
}
