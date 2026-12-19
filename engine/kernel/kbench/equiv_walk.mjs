// usage: node kbench/equiv_walk.mjs <older kernel.wasm> <newer kernel.wasm>
// Whole-memory comparison of two kernels over D1 frame scripts, restarts, pokes and sparse pokes (FAST_NOTES.md); only the header scratch +0x700..+0x780 is excepted.
import fs from "node:fs";
const L=async p=>(await WebAssembly.instantiate(fs.readFileSync(p),{})).instance.exports;
const a=await L(process.argv[2]), b=await L(process.argv[3]);
const HEAD=a.d1_head_ptr();
function same(tag){ const A=new Uint8Array(a.memory.buffer), B=new Uint8Array(b.memory.buffer);
  for(let j=0;j<A.length;j++){ if(j>=HEAD+0x700&&j<HEAD+0x780) continue; if(A[j]!==B[j]){console.log("DIFF",tag,"at 0x"+j.toString(16)); process.exit(1);} } }
function run(name,pre,frames,dt){ for(const x of [a,b]){x.d1_new(); pre(x);} 
  for(let i=0;i<frames;i++){ for(const x of [a,b]){ x.d1_frame(dt); x.d1_draw_build(1.0); x.acuity_apply&&0; } if(i%3==0||i==frames-1) same(name+" frame "+i); } console.log(name,"ok",frames,"frames, nsites",a.d1_nsites(),"ncloud",a.d1_ncloud(),"run",Number(a.d1_run())); }
run("rate12",x=>x.d1_set_rate(12),70,0.5);
run("rate2",x=>{},200,1/30);
run("build-only",x=>{},3,0);
// poke
const poke=x=>{x.d1_walk_init(1);const f=new Float64Array(x.memory.buffer,x.d1_cells_ptr(),1048576);let st=12345n;const M=(1n<<64n)-1n;for(let j=0;j<1048576;j++){st=(st*6364136223846793005n+1442695040888963407n)&M;f[j]=(Number(st>>11n)/9007199254740992-0.5)*2.0;}};
run("poke",x=>{poke(x);x.d1_set_rate(12)},40,0.5);
// sparse poke: a few sites near a corner, wrap case
const poke2=x=>{x.d1_walk_init(1);const f=new Float64Array(x.memory.buffer,x.d1_cells_ptr(),1048576);for(const i of [0,63,4095,262143,100000]){f[4*i]=0.3;f[4*i+3]=-0.7;}};
run("poke-sparse",x=>{poke2(x);x.d1_set_rate(12)},40,0.5);
run("plain",x=>{x.d1_walk_init(0);x.d1_set_rate(12)},40,0.5);
// more pokes: -0.0, denormals, random sparse sites of every parity, cycle 0 and 1, several seeds
let sd=99n;const R=()=>{sd=(sd*6364136223846793005n+1442695040888963407n)&((1n<<64n)-1n);return Number(sd>>11n)/9007199254740992;};
for(let c=0;c<12;c++){
  const sites=[];const ns=1+Math.floor(R()*12);for(let j=0;j<ns;j++)sites.push([Math.floor(R()*262144),Math.floor(R()*4),[0.5,-0.0,5e-324,-1e-310,1e-170,-2.5][Math.floor(R()*6)]]);
  const cyc=c%2;
  run("sparse"+c,x=>{x.d1_walk_init(cyc);const f=new Float64Array(x.memory.buffer,x.d1_cells_ptr(),1048576);for(const [i,k,v] of sites)f[4*i+k]=v;x.d1_set_rate(12);},34,0.5);
}
// restarts with the walk left to run past 15 steps (box saturates), then several restarts
run("long",x=>{x.d1_set_rate(12);},150,0.5);
// a host that fetches the live-buffer pointer in mid-run and writes into the lattice (random sites, -0.0, denormals), then runs on
for(let c=0;c<10;c++){
  const sites=[];const ns=1+Math.floor(R()*40);for(let j=0;j<ns;j++)sites.push([Math.floor(R()*262144),Math.floor(R()*4),[0.5,-0.0,5e-324,-1e-310,1e-170,-2.5,0.25][Math.floor(R()*7)]]);
  const at=2+Math.floor(R()*10);
  for(const x of [a,b]){x.d1_new();x.d1_set_rate(12);}
  for(let i=0;i<40;i++){
    for(const x of [a,b]){x.d1_frame(0.5);x.d1_draw_build(1.0);}
    if(i===at)for(const x of [a,b]){const f=new Float64Array(x.memory.buffer,x.d1_cells_ptr(),1048576);for(const [j,k,v] of sites)f[4*j+k]=v;}
    if(i%3==0||i==39)same("midpoke"+c+" frame "+i);
  }
  console.log("midpoke"+c,"ok at frame",at,"sites",ns);
}
// d1_step called directly: after init without any read (box not valid), past 15 steps, and in the middle of a run of frames
for(const x of [a,b]){x.d1_new();x.d1_walk_init(1);}
for(let i=0;i<22;i++){for(const x of [a,b])x.d1_step();same("direct step "+i);}
for(const x of [a,b]){x.d1_new();x.d1_set_rate(12);}
for(let i=0;i<30;i++){for(const x of [a,b]){x.d1_frame(0.5);x.d1_draw_build(1.0);if(i%4===1){x.d1_step();x.d1_step();}}same("frames+direct "+i);}
console.log("direct d1_step cases ok");
