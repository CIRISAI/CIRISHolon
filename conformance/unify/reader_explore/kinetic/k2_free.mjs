// k2: the free walk. (a) fd_beat with theta=0 on plane waves against the hop product;
// (b) frame identity cos w = cos p1 cos p2 cos p3; (c) zone averages of the group velocity.
import {readFileSync} from 'node:fs';
import {HOPS,hop,mul,ID,seg,beatU,cosOmega,axis,omegaGrad} from './walk.mjs';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const {instance:{exports:f}}=await WebAssembly.instantiate(readFileSync(ROOT+'engine/kernel/kernel_relational_simd.wasm'));
// (a) kernel check
let worst=0, worstFrame=0, worstBeatVsCube=0;
for(const L of [6,12,24]){
  for(const n of [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,2,3],[2,5,1],[3,3,3],[5,4,2]]){
    const k=n.map(v=>2*Math.PI*v/L);
    const cols=[];
    for(const spin of [0,1]){
      if(f.fd_init(L,1,0,-1/3,0)!==0) throw new Error('fd_init');
      for(let z=0;z<L;z++) for(let y=0;y<L;y++) for(let x=0;x<L;x++){
        const ph=k[0]*x+k[1]*y+k[2]*z; f.fd_set_cell(x,y,z,spin,0,Math.cos(ph),Math.sin(ph));
      }
      f.fd_beat(1);
      // read at site (1,2,3 mod L) and divide by the plane wave there
      const x=1%L,y=2%L,z=3%L, ph=k[0]*x+k[1]*y+k[2]*z, c=Math.cos(ph), s=Math.sin(ph);
      const col=[];
      for(const so of [0,1]){ const re=f.fd_get_re(x,y,z,so,0), im=f.fd_get_im(x,y,z,so,0); col.push([re*c+im*s, im*c-re*s]); }
      cols.push(col);
      // other copies stay empty, and every site carries the same 2-vector
      let leak=0; for(const cp of [1,2]) for(const so of [0,1]) leak=Math.max(leak,Math.abs(f.fd_get_re(x,y,z,so,cp)),Math.abs(f.fd_get_im(x,y,z,so,cp)));
      if(leak>0) throw new Error('copy leak '+leak);
    }
    const U=beatU(k);
    const K=[cols[0][0][0],cols[0][0][1], cols[1][0][0],cols[1][0][1], cols[0][1][0],cols[0][1][1], cols[1][1][0],cols[1][1][1]];
    for(let i=0;i<8;i++) worst=Math.max(worst,Math.abs(K[i]-U[i]));
    // frame identity, each of the three frames, p=2k
    const p=k.map(v=>2*v), want=Math.cos(p[0])*Math.cos(p[1])*Math.cos(p[2]);
    for(const fr of [0,1,2]) worstFrame=Math.max(worstFrame,Math.abs(cosOmega(seg(k,5*fr,5*fr+5))-want));
    // is the beat the cube of a frame?  cos(3w) against cos(Omega_beat)
    const w=Math.acos(want); worstBeatVsCube=Math.max(worstBeatVsCube,Math.abs(Math.cos(3*w)-cosOmega(U)));
  }
}
console.log('(a) fd_beat(theta=0, schedule 1) on plane waves, L=6,12,24, 8 momenta each, against the product of 15 hop matrices: worst component difference',worst);
console.log('(b) each frame: |Tr U_frame/2 - cos p1 cos p2 cos p3| worst',worstFrame,' (p = 2k, radians per cell)');
console.log('    beat against frame cubed: |cos(3w) - Tr U_beat/2| worst over those momenta',worstBeatVsCube);
// example momenta
for(const p of [[0.3,0,0],[0.3,0.3,0],[0.3,0.3,0.3],[1,0.7,0.4],[2,1,0.5]]){
  const k=p.map(v=>v/2), U=beatU(k), w=Math.acos(Math.cos(p[0])*Math.cos(p[1])*Math.cos(p[2]));
  const Om=Math.acos(cosOmega(U));
  // fold 3w into [0,pi]
  let t=(3*w)%(2*Math.PI); if(t>Math.PI) t=2*Math.PI-t;
  console.log(`    p=(${p}) per cell: w_frame=${w.toFixed(6)}  3w folded=${t.toFixed(6)}  Omega_beat=${Om.toFixed(6)}  difference=${(Om-t).toExponential(3)}`);
}
// (c) zone averages. p uniform on (-pi,pi]^3 per cell, midpoint grid N^3.
function zone(N){
  let v2f=0, v2b=0, sp_f=0, sp_b=0, cnt=0, vxvy=0, vx2=0, vy2=0, vz2=0, p2v2=0, px2=0, pxvx=0, om=0, v4=0;
  const hist=new Float64Array(21);
  for(let a=0;a<N;a++) for(let b=0;b<N;b++) for(let c=0;c<N;c++){
    const p=[-Math.PI+(a+0.5)*2*Math.PI/N,-Math.PI+(b+0.5)*2*Math.PI/N,-Math.PI+(c+0.5)*2*Math.PI/N];
    // frame formula
    const cx=Math.cos(p[0]),cy=Math.cos(p[1]),cz=Math.cos(p[2]),sx=Math.sin(p[0]),sy=Math.sin(p[1]),sz=Math.sin(p[2]);
    const cw=cx*cy*cz, sw2=1-cw*cw;
    const f2=(sx*sx*cy*cy*cz*cz+cx*cx*sy*sy*cz*cz+cx*cx*cy*cy*sz*sz)/sw2;
    v2f+=f2; sp_f+=Math.sqrt(f2);
    // beat: v per frame = (1/3) dOmega/dp
    const {Om,v}=omegaGrad(p.map(x=>x/2));
    const vx=v[0]/3,vy=v[1]/3,vz=v[2]/3, b2=vx*vx+vy*vy+vz*vz;
    v2b+=b2; sp_b+=Math.sqrt(b2); vxvy+=vx*vy; vx2+=vx*vx; vy2+=vy*vy; vz2+=vz*vz; v4+=b2*b2;
    p2v2+=p[0]*p[0]*vy*vy; px2+=p[0]*p[0]; pxvx+=p[0]*vx; om+=Om;
    hist[Math.min(20,Math.floor(Math.sqrt(b2)*20))]++;
    cnt++;
  }
  return {N,v2_frame:v2f/cnt,speed_frame:sp_f/cnt,v2_beat:v2b/cnt,speed_beat:sp_b/cnt,vx2:vx2/cnt,vy2:vy2/cnt,vz2:vz2/cnt,vxvy:vxvy/cnt,
    v4:v4/cnt,px2:px2/cnt,px2vy2:p2v2/cnt,pxvx_upper_band:pxvx/cnt,meanOmega:om/cnt,hist:Array.from(hist,h=>+(h/cnt).toFixed(4))};
}
for(const N of [24,48,96]){
  const r=zone(N);
  console.log(`(c) zone N=${N}:`,JSON.stringify(r));
  console.log(`    <v^2> frame formula ${r.v2_frame.toFixed(6)}  -> sqrt(<v^2>/3) = ${Math.sqrt(r.v2_frame/3).toFixed(6)} cells/frame;  beat quasi-energy ${r.v2_beat.toFixed(6)} -> ${Math.sqrt(r.v2_beat/3).toFixed(6)} cells/frame; rms speed ${Math.sqrt(r.v2_beat).toFixed(6)}`);
}
