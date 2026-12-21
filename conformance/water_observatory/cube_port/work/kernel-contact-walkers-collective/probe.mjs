import {readFileSync} from 'node:fs';
const K=process.argv[2];
const t0=performance.now();
// ---- contact
const cb=readFileSync(K+'/kernel_contact_simd.wasm');
const cm=new WebAssembly.Module(cb);
console.log('contact imports',JSON.stringify(WebAssembly.Module.imports(cm)));
const c=new WebAssembly.Instance(cm,{}).exports;
console.log('contact memory bytes',c.memory.buffer.byteLength,'pages',c.memory.buffer.byteLength/65536);
console.log('pair_ptr(before init)=0x'+c.pair_ptr().toString(16),'pair_count',c.pair_count(),'pair_ports_ptr=0x'+c.pair_ports_ptr().toString(16),'local_ptr=0x'+c.local_ptr().toString(16));
console.log('pair_beat before init ->',c.pair_beat(0));
const th=Math.PI/24,q=-1/3;
for(const [L,r] of [[1,0],[2,0],[6,0],[7,0],[2,1],[24,1],[25,1]]) console.log(`pair_init(${L},${r})`,c.pair_init(L,r,th,q),'count',c.pair_count());
console.log('pair_init angle too big ->',c.pair_init(6,1,2e6,q),' NaN ->',c.pair_init(6,1,NaN,q));
console.log('rs_hit(0,h) h=0..15',Array.from({length:16},(_,h)=>c.rs_hit(0,h)).join(''));
console.log('rs_hit(1,h) h=0..15',Array.from({length:16},(_,h)=>c.rs_hit(1,h)).join(''));
console.log('rs_kept_turn(6)',c.rs_kept_turn(6),'pi/4',Math.PI/4,' rs_kept_turn(1)',c.rs_kept_turn(1),'pi/24',Math.PI/24);
// pair_link / pair_momentum error codes
c.pair_init(4,0,th,q);
console.log('full: pair_link ok',c.pair_link(0,0,0,0.1),'bad walker',c.pair_link(2,0,0,0.1),'bad site',c.pair_link(0,64,0,0.1),'bad axis',c.pair_link(0,0,4,0.1),'pair_momentum in full',c.pair_momentum(0,0.1),'pair_ports in full',c.pair_ports(0));
c.pair_init(4,1,th,q);
console.log('rel: pair_link',c.pair_link(0,0,0,0.1),'pair_momentum ok',c.pair_momentum(0,0.1),'bad axis',c.pair_momentum(3,0.1),'pair_ports(2)',c.pair_ports(2));
// ---- extract the 4x4 contact unitary from the relative sector at L=2 K=0: all hops return (L=2: +1 and -1 same site; weight 2 = identity shift)
// Instead use local_contact phases:
const z=new Float64Array(c.memory.buffer,c.local_ptr(),2);
function phase(n,j,m){ z[0]=1; z[1]=0; const rc=c.local_contact(n,j,m,th,q,1); return [rc,Math.atan2(z[1],z[0])]; }
for(const [n,j,m] of [[1,1,1],[1,1,-1],[2,0,0],[2,2,0],[2,2,2],[2,2,-2],[3,1,1],[3,3,1],[3,3,3],[4,0,0],[4,4,4]]) {
  const [rc,a]=phase(n,j,m); const expect=-th*((n-j)*(n+j+2)/8+q*(m*m-n)/2);
  console.log(`local_contact N=${n} J=${j} M=${m} rc=${rc} angle=${a.toFixed(12)} (pi/${(Math.PI/a).toFixed(4)}) formula=${expect.toFixed(12)}`);
}
console.log('local_contact invalid: ',c.local_contact(3,2,0,th,q,1),c.local_contact(2,2,1,th,q,1),c.local_contact(1,1,1,th,q,32769));
// ---- walkers
const wb=readFileSync(K+'/kernel_walkers_simd.wasm');
const wm=new WebAssembly.Module(wb);
console.log('walkers imports',JSON.stringify(WebAssembly.Module.imports(wm)));
for(const [ini,max,shared] of [[159,49152,true],[160,49152,true],[160,160,true],[160,49153,true],[160,160,false]]) {
  try { const memory=new WebAssembly.Memory({initial:ini,maximum:max,shared}); const w=new WebAssembly.Instance(wm,{env:{memory}}).exports;
    console.log(`walkers instantiate initial=${ini} max=${max} shared=${shared}: ok; exports nw_*:`,Object.keys(w).filter(k=>k.startsWith('nw_')).map(k=>`${k}/${w[k].length}`).join(' ')); }
  catch(e){ console.log(`walkers instantiate initial=${ini} max=${max} shared=${shared}: FAIL ${e.message.slice(0,110)}`); }
}
// ---- collective
const lb=readFileSync(K+'/kernel_collective_simd.wasm');
const lm=new WebAssembly.Module(lb);
console.log('collective imports',JSON.stringify(WebAssembly.Module.imports(lm)),'exports',JSON.stringify(WebAssembly.Module.exports(lm)));
for(const [ini,max,shared] of [[1,16384,true],[1,16385,true],[1,1,true],[1,16384,false]]) {
  try { const memory=new WebAssembly.Memory({initial:ini,maximum:max,shared}); const w=new WebAssembly.Instance(lm,{env:{memory}}).exports;
    console.log(`collective instantiate initial=${ini} max=${max} shared=${shared}: ok;`,Object.keys(w).map(k=>`${k}/${w[k].length}`).join(' ')); }
  catch(e){ console.log(`collective instantiate initial=${ini} max=${max} shared=${shared}: FAIL ${e.message.slice(0,110)}`); }
}
console.log('ms',(performance.now()-t0).toFixed(1));
