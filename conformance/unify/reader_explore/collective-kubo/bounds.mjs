// Where do the committed truncation bounds pass (ok:true at the 1e-6 gate) and fail?
// One beat, theta=pi/24, q=-1/3 (the hosts' defaults). workers <= 2.
const K=new URL('../../../../engine/kernel/', import.meta.url).pathname;
const {boxes}=await import(K+'collective_boxes.mjs');
const {cluster}=await import(K+'clusters.mjs');
const {layout}=await import(K+'walkers.mjs');
const {collective,transverseReturn}=await import(K+'collective.mjs');
const part=process.argv[2]??'A';
const Ns=[1,2,3,4,5,6,8,12,16,24,48,96,192];
const fmt=x=>x.toExponential(2);
async function scan(Ls,cut,extra={}) {
  for(const L of Ls) {
    const targets=Ns.map(N=>({L,N}));
    let rows;
    const s=performance.now();
    try { rows=await boxes({targets,workers:2,...cut,...extra}); }
    catch(e) { console.log(JSON.stringify({L,...cut,...extra,refused:e.message})); continue; }
    const pass=rows.filter(r=>r.ok).map(r=>r.N), fail=rows.filter(r=>!r.ok);
    console.log(JSON.stringify({L,side:rows[0].side,...cut,...extra,passN:pass,
      maxPassDensity:pass.length?fmt(Math.max(...pass)/L**3):null,
      firstFail:fail.length?{N:fail[0].N,density:fmt(fail[0].N/L**3),maxBound:fmt(Math.max(...fail[0].bound)),tail:fmt(fail[0].tail)}:null,
      bounds:rows.map(r=>[r.N,fmt(Math.max(...r.bound))]),maxDim:Math.max(...rows.map(r=>r.maxDim)),ms:Math.round(performance.now()-s)}));
  }
}
if(part==='A') {
  const Ls=[4,6,8,10,12,18,24,48,96,192,384];
  await scan(Ls,{rank:0});
  await scan(Ls,{rank:1});
  await scan(Ls,{depth:1});
}
if(part==='B') {
  // complete sectors of the conditional jobs: rank 2 = three labels in the tag's class
  await scan([6],{rank:2});               // limit 20, V=27
  await scan([4],{rank:5},{limit:6});     // complete through six labels, V=8
  await scan([12,24,48,96,192,384],{rank:2},{limit:3});  // side 12, V=216: only three labels fit the budget
  await scan([12,24,48,96,192,384],{depth:2},{limit:3});
}
if(part==='C') {
  // exact-walker cluster host: bound = |S-P| + tail*(12 t)^d ; and its memory preflight
  for(const [L,N,order] of [[6,3,3],[6,4,4],[6,5,4],[12,3,3],[12,4,3],[12,24,3],[24,3,3],[24,4,3],[96,4,3],[96,8,3],[96,16,3]]) {
    const s=performance.now();
    try {
      const r=await cluster({L,populations:[N],order,workers:2});
      const last=r.runs[0].series[0].orders.at(-1);
      console.log(JSON.stringify({host:'cluster',L,N,density:fmt(N/L**3),order,kernelL:r.kernelL,p:r.p,peakKernelMiB:r.peakKernelMiB,
        tail:fmt(last.tail),maxBound:fmt(Math.max(...last.bound)),ok:last.ok,ms:Math.round(performance.now()-s)}));
    } catch(e) { console.log(JSON.stringify({host:'cluster',L,N,order,refused:e.message})); }
  }
  // memory preflights (no run): exact tensor with jets
  for(const [N,L,even,relative] of [[2,10,false,false],[2,12,false,false],[3,4,false,false],[3,5,false,false],[3,6,false,false],[4,3,false,false],[4,4,false,false],[5,2,false,false],[6,2,false,false],
      [3,18,true,true],[3,24,true,true],[4,10,true,true],[4,12,true,true],[5,6,true,true],[6,4,true,true],[6,6,true,true]]) {
    for(const memoryMiB of [1024,3072]) {
      try { const l=layout(N,L,even,{relative,jet:true,memoryMiB}); console.log(JSON.stringify({host:'walkers layout jet',N,L,even,relative,memoryMiB,MiB:l.pages/16,fits:true})); break; }
      catch(e) { console.log(JSON.stringify({host:'walkers layout jet',N,L,even,relative,memoryMiB,fits:false,why:e.message})); }
    }
  }
  // transverseReturn admissible sizes (preflight by exception; small ones only are run)
  for(const [N,L] of [[2,4],[2,24],[2,26],[3,4],[3,6],[4,4]]) {
    try { const s=performance.now(); const r=transverseReturn({N,L}); console.log(JSON.stringify({host:'transverseReturn',N,L,ok:true,tangentNorm2:r.tangentNorm2,ms:Math.round(performance.now()-s)})); }
    catch(e) { console.log(JSON.stringify({host:'transverseReturn',N,L,ok:false,why:e.message})); }
  }
}
