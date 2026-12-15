// Solve (zI-U)x = source by a 24-component contact system. All travel and
// collision data come from the WASM. Complex numbers are interleaved doubles.
import assert from 'node:assert/strict';

// Separable periodic transform of four spin lanes. Reuse twiddles per box.
function transform(L) {
  const V=L**3, cs=[], sn=[];
  for(let k=0;k<L*L;k++) {
    cs.push(Math.cos(2*Math.PI*k/L)); sn.push(Math.sin(2*Math.PI*k/L));
  }
  return (input,inv=false)=>{
    let x=input;
    for(const stride of [1,L,L*L]) {
      const y=new Float64Array(x.length);
      for(let i=0;i<V;i++) {
        const u=Math.floor(i/stride)%L;
        for(let j=0;j<L;j++) {
          const a=cs[u*j], b=inv?sn[u*j]:-sn[u*j];
          let p=8*(i+(j-u)*stride);
          for(let q=8*i;q<8*i+8;q+=2,p+=2) {
            y[q]+=a*x[p]-b*x[p+1]; y[q+1]+=a*x[p+1]+b*x[p];
          }
        }
      }
      x=y;
    }
    if(inv) for(let i=0;i<x.length;i++) x[i]/=V;
    return x;
  };
}

// In-place Gauss-Jordan inversion with partial pivoting. Refuse numerically
// unresolved poles; this solves off the spectrum, not at a singular root.
function invert(a,n) {
  const b=new Float64Array(2*n*n);
  for(let i=0;i<n;i++) b[2*(n+1)*i]=1;
  for(let j=0;j<n;j++) {
    let pivot=j, best=0;
    for(let i=j;i<n;i++) {
      const p=2*(i*n+j), v=Math.hypot(a[p],a[p+1]);
      if(v>best) { best=v; pivot=i; }
    }
    if(!(best>64*Number.EPSILON*n)) throw new Error(`unresolved ${n}-channel pivot ${j}`);
    const row=2*j*n;
    if(pivot!==j) for(const m of [a,b]) for(let k=0;k<2*n;k++) {
      const p=2*pivot*n+k, q=row+k;
      const v=m[p]; m[p]=m[q]; m[q]=v;
    }
    const r=a[row+2*j]/(best*best), s=-a[row+2*j+1]/(best*best);
    for(const m of [a,b]) for(let k=row;k<row+2*n;k+=2) {
      const u=m[k],v=m[k+1]; m[k]=r*u-s*v; m[k+1]=r*v+s*u;
    }
    for(let i=0;i<n;i++) if(i!==j) {
      const off=2*i*n, u=a[off+2*j], v=a[off+2*j+1];
      for(const m of [a,b]) for(let k=0;k<2*n;k+=2) {
        m[off+k]-=u*m[row+k]-v*m[row+k+1];
        m[off+k+1]-=u*m[row+k+1]+v*m[row+k];
      }
    }
  }
  return b;
}

function apply(m,x,y,off=0) {
  const n=Math.sqrt(m.length/2);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const p=2*(i*n+j), q=off+2*j;
    y[off+2*i]+=m[p]*x[q]-m[p+1]*x[q+1];
    y[off+2*i+1]+=m[p]*x[q+1]+m[p+1]*x[q];
  }
}

// Owns the instance's pair workspace until the returned solve is retired.
export function factor(w,L,K,theta,charge,[zr,zi]) {
  assert.equal(K.length,3);
  const V=L**3, fft=transform(L);
  function init(t) {
    assert.equal(w.pair_init(L,1,t,charge),0);
    K.forEach((v,a)=>assert.equal(w.pair_momentum(a,v),0));
  }
  init(0);
  const x=new Float64Array(w.memory.buffer,w.pair_ptr(),8*V);
  const ports=new Float64Array(w.memory.buffer,w.pair_ports_ptr(),48);
  // Four impulse responses give every block of the free convolution.
  const columns=[];
  for(let j=0;j<4;j++) {
    x.fill(0); x[2*j]=1; assert.equal(w.pair_beat(0),0);
    columns.push(fft(x));
  }
  const blocks=Array.from({length:V},(_,k)=>{
    const a=new Float64Array(32);
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
      const p=8*i+2*j, q=8*k+2*i;
      a[p]=(i===j?zr:0)-columns[j][q]; a[p+1]=(i===j?zi:0)-columns[j][q+1];
    }
    return invert(a,4);
  });
  function R(v) {
    const f=fft(v), y=new Float64Array(f.length);
    for(let k=0;k<V;k++) apply(blocks[k],f,y,8*k);
    return fft(y,true);
  }
  init(theta);
  function B(v) { x.set(v); assert.equal(w.pair_ports(0),0); return ports.slice(); }
  function J(b) { ports.set(b); x.fill(0); assert.equal(w.pair_ports(1),0); return x.slice(); }
  const small=new Float64Array(2*24*24);
  for(let j=0;j<24;j++) {
    const e=new Float64Array(48); e[2*j]=1;
    const col=B(R(J(e)));
    for(let i=0;i<24;i++) {
      const p=2*(24*i+j);
      small[p]=e[2*i]-col[2*i]; small[p+1]=-col[2*i+1];
    }
  }
  const inverse=invert(small,24);
  return source=>{
    assert.equal(source.length,x.length);
    const free=R(source), b=new Float64Array(48);
    apply(inverse,B(free),b);
    const correction=R(J(b));
    return free.map((v,i)=>v+correction[i]);
  };
}
