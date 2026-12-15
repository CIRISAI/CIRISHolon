import {walkers} from './walkers.mjs';

function aligned(w,N) {
  const u=w.state, stride=2**(N+1);
  for(let i=0;i<u.length;i+=stride) u[i]=Math.sqrt(stride/u.length);
}

// Project the added up-spin back onto its original axial plane wave.
// Removing that wave from the tensor gives a uniform source -k on label 0.
// Both tensors use the same last label as translation anchor.
export async function addition({N,L,k,axis=2,beats=1,theta=Math.PI/24,q=-1/3,workers=1}) {
  if(!Number.isSafeInteger(beats)||beats<1||!Number.isFinite(k)) throw new RangeError('invalid addition probe');
  const cfg={L,axis,theta,q,relative:true,workers};
  const plus=await walkers({...cfg,N:N+1,source:-k});
  let base;
  try {
    base=await walkers({...cfg,N});
    aligned(base,N); aligned(plus,N+1);
    const V=L**3, stride=2**(N+1), series=[];
    for(let t=1;t<=beats;t++) {
      await base.beat(); await plus.beat();
      const x=base.state,y=plus.state;
      let re=0,im=0;
      for(let i=0;i<x.length;i+=stride) for(let j=0;j<V;j++) {
        const offset=2*(i*V+j*stride);
        for(let b=0;b<stride;b+=2) {
          const a=x[i+b],c=x[i+b+1],d=y[offset+b],e=y[offset+b+1];
          re+=a*d+c*e; im+=a*e-c*d;
        }
      }
      series.push([re/Math.sqrt(V),im/Math.sqrt(V)]);
    }
    return series;
  } finally { await plus.close(); await base?.close(); }
}

// External periodic link A_axis = s cos(2 pi x_transverse / L), all labels.
// Return the two derivatives of the overlap with the zero-source evolution.
export async function current({N,L,axis=0,transverse=1,beats=1,theta=Math.PI/24,q=-1/3,workers=1}) {
  if(!Number.isSafeInteger(beats)||beats<1||transverse===null) throw new RangeError('invalid current probe');
  const w=await walkers({N,L,axis,transverse,theta,q,workers,jet:true});
  try {
    aligned(w,N);
    const series=[];
    for(let t=1;t<=beats;t++) {
      await w.beat();
      const x=w.state,v=w.tangent,h=w.hessian;
      let a=0,b=0,c=0,d=0,n=0,overlap=0,imag=0;
      for(let i=0;i<x.length;i+=2) {
        a+=x[i]*v[i]+x[i+1]*v[i+1]; b+=x[i]*v[i+1]-x[i+1]*v[i];
        c+=x[i]*h[i]+x[i+1]*h[i+1]; d+=x[i]*h[i+1]-x[i+1]*h[i];
        n+=v[i]**2+v[i+1]**2;
        if(i%2**(N+1)===0) { overlap+=x[i]; imag+=x[i+1]; }
      }
      series.push({first:[a,b],second:[c,d],tangentNorm2:n,normHessian:2*(c+n),
        survival:(overlap**2+imag**2)/L**(3*N)});
    }
    return series;
  } finally { await w.close(); }
}
