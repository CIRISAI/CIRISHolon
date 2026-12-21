// Transverse link response of the committed hosts against density and box size.
// Defaults of the hosts: theta=pi/24, q=-1/3. Free reference = N x (one label), from the same kernel.
const K=new URL('../../../../engine/kernel/', import.meta.url).pathname;
const {transverseReturn}=await import(K+'collective.mjs');
const {current}=await import(K+'channels.mjs');
const part=process.argv[2]??'1';
const pairs=[[0,1],[1,2],[2,0]];
const out=o=>console.log(JSON.stringify(o));
// analytic free value: (N/2) |sum_h w_h exp(i q W_h)|^2, W_h = transverse weight travelled before hop h
function freeAnalytic(N,L,axis,transverse,beats) {
  const q=2*Math.PI/L; let W=0,re=0,im=0;
  for(let step=0;step<15*beats;step++) {
    const r=step%5,a=(Math.floor(step/5)+Math.min(r,4-r))%3,w=r===2?2:1;
    if(a===transverse) W+=w;
    if(a===axis) { re+=w*Math.cos(q*W); im+=w*Math.sin(q*W); }
  }
  return N/2*(re*re+im*im);
}
if(part==='1') {
  // A. exact labelled tensor (channels.current): density series at fixed box, q = 2 pi / L
  for(const [L,Ns,beats] of [[2,[1,2,3,4,5],4],[3,[1,2,3],4],[4,[1,2],4],[6,[1,2],3]]) for(const [axis,transverse] of pairs) {
    let one=null;
    for(const N of Ns) {
      const s=performance.now(), series=await current({N,L,axis,transverse,beats,workers:2});
      if(N===1) one=series;
      series.forEach((r,t)=>out({host:'current',L,N,axis,transverse,beat:t+1,density:N/L**3,
        tangentNorm2:r.tangentNorm2,reSecond:r.second[0],imSecond:r.second[1],imFirst:r.first[1],normHessian:r.normHessian,survival:r.survival,
        freeN:N*one[t].tangentNorm2,freeAnalytic:freeAnalytic(N,L,axis,transverse,t+1),
        added:r.tangentNorm2-N*one[t].tangentNorm2,ms:Math.round(performance.now()-s)}));
    }
  }
}
if(part==='2') {
  // B. occupation host (transverseReturn): two labels over box size, three labels at L=4
  for(const L of [4,6,8,10,12,14,16,18,20,22,24]) for(const [axis,transverse] of pairs) {
    const s=performance.now(), r=transverseReturn({N:2,L,axis,transverse,beats:1});
    const f=freeAnalytic(2,L,axis,transverse,1);
    out({host:'transverseReturn',L,N:2,axis,transverse,beat:1,density:2/L**3,tangentNorm2:r.tangentNorm2,imSecond:r.second[1],
      normHessian:r.normHessian,freeAnalytic:f,added:r.tangentNorm2-f,addedTimesL3:(r.tangentNorm2-f)*L**3,imSecondTimesL3:r.second[1]*L**3,ms:Math.round(performance.now()-s)});
  }
}
if(part==='3') {
  for(const [N,L,beatList] of [[1,4,[1,2,3,4]],[2,4,[1,2,3,4,6,8]],[3,4,[1,2,3,4]],[2,12,[2,3]],[2,24,[2]]]) for(const [axis,transverse] of (L>=12?[[0,1]]:pairs)) for(const beats of beatList) {
    const s=performance.now(), r=transverseReturn({N,L,axis,transverse,beats});
    const f=freeAnalytic(N,L,axis,transverse,beats);
    out({host:'transverseReturn',L,N,axis,transverse,beat:beats,density:N/L**3,tangentNorm2:r.tangentNorm2,imSecond:r.second[1],
      normHessian:r.normHessian,freeAnalytic:f,added:r.tangentNorm2-f,ms:Math.round(performance.now()-s)});
  }
  // one cross-check of the occupation host against the labelled tensor at three labels (not in the record)
  const s=performance.now(), [c]=await current({N:3,L:4,axis:0,transverse:1,beats:1,workers:2});
  const t=transverseReturn({N:3,L:4,axis:0,transverse:1,beats:1});
  out({check:'N=3 L=4 current vs transverseReturn',current:c,transverseReturn:t,diffTangent:c.tangentNorm2-t.tangentNorm2,diffIm:c.second[1]-t.second[1],ms:Math.round(performance.now()-s)});
}
