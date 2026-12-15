// Riesz projector applied to a block of probes, without forming a full
// square matrix. One 24-port factorization per quadrature node, shared by
// every probe. The contour and the completeness of the probes are caller data.
import {factor} from './resolvent.mjs';

export function project(w,{L,K,theta,q,center,radius,nodes},probes) {
  if(!Number.isInteger(nodes)||nodes<4||!(radius>0)||!Number.isFinite(radius)||
      center.length!==2||!center.every(Number.isFinite)||!probes.length||
      probes.some(x=>x.length!==8*L**3)) throw new RangeError('invalid contour or probes');
  const result=probes.map(x=>new Float64Array(x.length));
  for(let j=0;j<nodes;j++) {
    const angle=2*Math.PI*j/nodes;
    const a=radius*Math.cos(angle), b=radius*Math.sin(angle);
    const solve=factor(w,L,K,theta,q,[center[0]+a,center[1]+b]);
    for(let p=0;p<probes.length;p++) {
      const v=solve(probes[p]), y=result[p];
      for(let i=0;i<v.length;i+=2) {
        y[i]+=(a*v[i]-b*v[i+1])/nodes;
        y[i+1]+=(a*v[i+1]+b*v[i])/nodes;
      }
    }
  }
  return result;
}

// Normalized Hilbert-Schmidt overlap of P applied to the same probe frame.
// Equals tr(PQ)/sqrt(rank P rank Q) when that frame spans both ranges.
export function overlap(x,y) {
  if(x.length!==y.length) throw new RangeError('probe count mismatch');
  let xx=0,yy=0,xy=0;
  for(let j=0;j<x.length;j++) {
    if(x[j].length!==y[j].length) throw new RangeError('probe dimension mismatch');
    for(let i=0;i<x[j].length;i++) {
      xx+=x[j][i]**2; yy+=y[j][i]**2; xy+=x[j][i]*y[j][i];
    }
  }
  if(!(xx>0&&yy>0)) throw new RangeError('empty projection');
  return xy/Math.sqrt(xx*yy);
}
