const K='/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', M=await import(K+'map5a.mjs'), f=M.readRows(K+'map5a.json'); let n=0;
const o=(c)=>[[0,1],[0,2],[1,2]].map(([a,b])=>Math.hypot(...[0,1,2].map((k)=>c[9*a+k]-c[9*b+k])));
for (let i=0;i<f.counts.thirds && n<4;i++){ const r=M.rowOf(f,'thirds',i); if(r.flag===1){ const s=M.rowOf(f,'thirds',i+1); console.log(i,r.draw,r.meets,s.meets,o(r.c).map((x)=>x.toFixed(3)),o(s.c).map((x)=>x.toFixed(3)),Math.log(o(s.c)[0]/o(r.c)[0]).toFixed(5)); n++; i+=3000; } }
