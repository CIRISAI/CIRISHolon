// WB3 model: kind 1 (bloch matrix) against kind 0 (read_vec) on WC's stationary beat, platform-like trig (V8 Math).
// Off-grid only: axes listed below (no 15,30,45,60,75,90), widths h=0.02 (held script) and random node-law h != {1,2,4}/512.
import {bloch,axis,readVec,readBloch} from './bloch_port.mjs';
const u=2**-53, E=32*u;
const SUBS=[[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const gvec=k=>SUBS.map(([a,c])=>1.0-Math.cos(c*k[a]));
const cum=(g,p)=>{let s=0.0;for(let i=0;i<p;i++)s+=g[i];return s;};
function trig(g,places,delta){const out=[];let prev=0.0;for(const p of places){const c=cum(g,p);const seg=c-prev;prev=c;out.push([Math.cos(delta*seg),Math.sin(delta*seg)]);}
 const seg=cum(g,15)-prev; out.push([Math.cos(delta*seg),Math.sin(delta*seg)]); return out;}
function beat(f,tr,n,kind,e,B,a){let [f0,f1,f2]=f;const r=tr.length-1;
 for(let si=0;;si++){const [c,s]=tr[si];const x=f0,y=f1;f0=c*x-s*y;f1=s*x+c*y;if(si>=r)break;
  if(kind===0){[f0,f1,f2]=readVec([f0,f1,f2],n,e);}else{[f0,f1,f2]=readBloch(B,[f0,f1,f2]);}}
 f0=f0+a*(n[0]-f0);f1=f1+a*(0.0-f1);f2=f2+a*(n[2]-f2);return [f0,f1,f2];}
export {gvec,trig,beat,SUBS};
if(process.argv[2]==='held'){
 const axes=[7,22,37,52,67,83,89.5].concat(process.argv[3]==='many'?Array.from({length:40},(_,i)=>1.3+i*2.211).filter(d=>![15,30,45,60,75,90].includes(d)):[]);
 const delta=0.02,h=0.02,aP=0.01; const e=Math.exp(-h);
 const step=Number(process.argv[4]||1);
 const ks=[];for(let m3=0;m3<16;m3++)for(let m2=0;m2<16;m2++)for(let m1=0;m1<16;m1++)ks.push([m1,m2,m3].map(m=>2*Math.PI*(m+0.5)/16));
 const states=ks.filter((_,i)=>i%step===0);
 const pins=new Set([1,2,10,100,4000,4100]);
 let worstRatio=0,worstAbs=0;
 for(const d of axes){const n=axis(d);const B=bloch(n,e);
  for(const places of [[0],[0,5,10]]){const r=places.length;const trs=states.map(k=>trig(gvec(k),places,delta));
   let F0=states.map(()=>[n[0],0.0,n[2]]),F1=states.map(()=>[n[0],0.0,n[2]]);let mx=0,mxr=0;
   for(let t=1;t<=4100;t++){const a=t<=4000?aP:0.0;
    for(let i=0;i<states.length;i++){F0[i]=beat(F0[i],trs[i],n,0,e,B,a);F1[i]=beat(F1[i],trs[i],n,1,e,B,a);}
    if(pins.has(t)){const Non=Math.min(t,4000),Noff=Math.max(0,t-4000);const bar=Math.sqrt(3)*E*r*(Math.min(Non,1/aP)+Noff);
     let m=0;for(let i=0;i<states.length;i++)for(let q=0;q<3;q++)m=Math.max(m,Math.abs(F1[i][q]-F0[i][q]));
     mx=Math.max(mx,m);mxr=Math.max(mxr,m/bar);}}
   worstRatio=Math.max(worstRatio,mxr);worstAbs=Math.max(worstAbs,mx);
   console.log(`d=${d} r=${r} maxdiff=${(mx/u).toFixed(2)}u worst fraction of bar=${mxr.toExponential(3)}`);}}
 console.log('WORST fraction',worstRatio,'abs',worstAbs/u,'u');}
