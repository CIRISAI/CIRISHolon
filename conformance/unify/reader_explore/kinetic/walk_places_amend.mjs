// Shared host algebra: the one-walker free beat on a plane wave, k in radians per kernel site
// (kernel site = half a cell), p = 2k in radians per cell. Hops: S = exp(-i w k_a sigma_a).
export const HOPS=[[0,1],[1,1],[2,2],[1,1],[0,1], [1,1],[2,1],[0,2],[2,1],[1,1], [2,1],[0,1],[1,2],[0,1],[2,1]];
export const PULSE=h=>[1,2,6,7,11,12].includes(h);   // SPEC_READER Amendment 1 (baa0639e): bit h+1 of 0x318c, 0-based hop just shifted (pulse after sub-steps 2, 3, 7, 8, 12, 13)
// 2x2 complex matrices as [a_re,a_im,b_re,b_im,c_re,c_im,d_re,d_im] for [[a,b],[c,d]]
export function hop(a,ang){            // exp(-i ang sigma_a)
  const c=Math.cos(ang),s=Math.sin(ang);
  if(a===0) return [c,0, 0,-s, 0,-s, c,0];
  if(a===1) return [c,0, -s,0, s,0, c,0];
  return [c,-s, 0,0, 0,0, c,s];
}
export function mul(A,B){
  const o=new Array(8);
  for(let i=0;i<2;i++) for(let j=0;j<2;j++){
    let re=0,im=0;
    for(let k=0;k<2;k++){
      const ar=A[2*(2*i+k)],ai=A[2*(2*i+k)+1],br=B[2*(2*k+j)],bi=B[2*(2*k+j)+1];
      re+=ar*br-ai*bi; im+=ar*bi+ai*br;
    }
    o[2*(2*i+j)]=re; o[2*(2*i+j)+1]=im;
  }
  return o;
}
export const ID=[1,0,0,0,0,0,1,0];
// product of hops h0..h1-1 (chronological, earliest on the right)
export function seg(k,h0,h1){ let U=ID; for(let h=h0;h<h1;h++){const [a,w]=HOPS[h%15]; U=mul(hop(a,w*k[a]),U);} return U; }
export const beatU=k=>seg(k,0,15);
export const cosOmega=U=>(U[0]+U[6])/2;
// Omega in [0,pi] and unit axis n with U = cos(Omega) - i sin(Omega) n.sigma
export function axis(U){
  const c=Math.max(-1,Math.min(1,(U[0]+U[6])/2)), Om=Math.acos(c), s=Math.sin(Om);
  // -i s n_z = (U00-U11)/2 ; -i s (n_x - i n_y) = U01 ; -i s (n_x + i n_y) = U10
  const nz=-(U[1]-U[7])/2/s, nx=-(U[3]+U[5])/2/s, ny=(U[4]-U[2])/2/s;
  return {Om,n:[nx,ny,nz]};
}
// gradient of Omega(p) per cell momentum p=2k: dOmega/dp_a = -(1/sin Om) d(cos Om)/dp_a, exact product rule
export function omegaGrad(k){
  const pre=[ID]; for(let h=0;h<15;h++){const [a,w]=HOPS[h]; pre.push(mul(hop(a,w*k[a]),pre[h]));}
  const suf=new Array(16); suf[15]=ID; for(let h=14;h>=0;h--){const [a,w]=HOPS[h]; suf[h]=mul(suf[h+1],hop(a,w*k[a]));}
  const U=pre[15], c=Math.max(-1,Math.min(1,(U[0]+U[6])/2)), Om=Math.acos(c), s=Math.sin(Om);
  const g=[0,0,0];
  for(let h=0;h<15;h++){
    const [a,w]=HOPS[h];
    // d/dk_a exp(-i w k sigma) = (-i w sigma_a) exp(...); trace of suf[h+1] * (-i w sigma_a) * hop * pre[h]
    const M=mul(hop(a,w*k[a]),pre[h]);
    const sg = a===0? [0,0,1,0,1,0,0,0] : a===1? [0,0,0,-1,0,1,0,0] : [1,0,0,0,0,0,-1,0];
    const T=mul(suf[h+1],mul(sg,M));
    // (-i w) * Tr(T)/2 -> real part = w * Im(Tr T)/2
    g[a]+= w*(T[1]+T[7])/2;
  }
  // dcos/dk_a = g[a]; dOmega/dk_a = -g/s ; dOmega/dp_a = dOmega/dk_a /2
  return {Om,v:[-g[0]/s/2,-g[1]/s/2,-g[2]/s/2],U};
}
