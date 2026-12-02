import {readFileSync} from 'node:fs';
for (const f of process.argv.slice(2)) {
  const {instance:{exports:e}} = await WebAssembly.instantiate(readFileSync(f), {});
  for (let w=0;w<5;w++){e.init(0.9); for(let i=0;i<300;i++)e.frame(1);}
  let best=1e9; for(let r=0;r<40;r++){e.init(0.9); const t0=performance.now(); for(let i=0;i<300;i++)e.frame(1); best=Math.min(best,(performance.now()-t0)/300);}
  e.init(0.9); for(let i=0;i<300;i++)e.frame(1);
  console.log(f.split('/').pop(), 'bytes', readFileSync(f).length, 'us/frame', (best*1000).toFixed(2), 'digest', BigInt.asUintN(64,e.digest()).toString(16), 'm2', e.second_moment());
}
