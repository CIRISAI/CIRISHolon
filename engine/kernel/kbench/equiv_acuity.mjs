// usage: node kbench/equiv_acuity.mjs <older kernel.wasm> <newer kernel.wasm> <engine/kernel dir>
// (FAST_NOTES.md: the A1 gate is not in this tree, so this is the byte-for-byte check of acuity_apply between two kernels)
// A1 equivalence: two kernels (before / after) on (a) D1 frames with the Rust scene's camera block, several cull/eps variants,
// (b) synthetic random records through acuity_test_build with random cameras. After every acuity_apply the WHOLE memory of the
// two instances is compared byte for byte (the kernel scratch cache bytes ACUSCR+0x100..+0x900 and the D1 header scratch excepted),
// and the return values.
import fs from "node:fs"; import path from "node:path";
const kdir = process.argv[4];
const L=async p=>(await WebAssembly.instantiate(fs.readFileSync(p),{})).instance.exports;
const a=await L(process.argv[2]), b=await L(process.argv[3]);
// camera block from the Rust wasm
const rmod=await WebAssembly.compile(fs.readFileSync(path.join(kdir,"kbench/rust/holon_draw_ladder.wasm")));
const env={};for(const im of WebAssembly.Module.imports(rmod))env[im.name]=im.name==="host_text"?(p,l,s,o)=>{const f=new Float32Array(rw.memory.buffer,o,8);f.fill(0);f[4]=1;f[5]=1;return 0;}:()=>0;
const rw=(await WebAssembly.instantiate(rmod,{env})).exports;
rw.hl_band(0,0,0);let at=-1;for(let i=0;i<rw.hl_story_len();i++)if(rw.hl_story_scene(i)===1){at=i;break;}
const home={z:rw.hl_story_home(at,0),yaw:rw.hl_story_home(at,1),pitch:rw.hl_story_home(at,2)};rw.hl_overlay(0,0);rw.hl_story_begin(at);
rw.hl_view_world(home.z,home.yaw,home.pitch,1280,800,1,0);
const cptr=rw.hl_scratch(0x180),cn=rw.hl_acucam(cptr);const acam=Uint8Array.from(new Uint8Array(rw.memory.buffer,cptr,cn));
let seed=0x1234567;const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296;};
const ACU=a.acu_cam();
function same(tag){const A=Buffer.from(a.memory.buffer),B=Buffer.from(b.memory.buffer);const hd=a.d1_head_ptr();
  const skip=[[0x25A0700,0x25A0F00],[hd+0x700,hd+0x780]].sort((x,y)=>x[0]-y[0]);let pos=0;
  const cmp=(s0,e0)=>{ if(s0>=e0)return; if(Buffer.compare(A.subarray(s0,e0),B.subarray(s0,e0))!==0){ for(let j=s0;j<e0;j++)if(A[j]!==B[j]){console.log("DIFF",tag,"at 0x"+j.toString(16),A[j],B[j]);process.exit(1);} } };
  for(const [s0,e0] of skip){cmp(pos,s0);pos=e0;} cmp(pos,A.length);}
function setcam(x,bytes,cull,eps,mut){const m=new Uint8Array(x.memory.buffer,ACU,0x180);m.set(bytes.subarray(4),4);const dv=new DataView(x.memory.buffer);dv.setInt32(ACU+0xC8,cull,true);if(eps!==undefined)dv.setFloat64(ACU+0xB8,eps,true);if(mut)mut(dv);m.set(bytes.subarray(0,4));}
let n=0;const tally={emitted:0,off:0,behind:0,outKept:0,behKept:0,over:0,nf:0,lv:[0,0,0,0],rows:0};const tl=(x)=>{const dv=new DataView(x.memory.buffer,x.acu_cert(),0x50);tally.emitted+=dv.getUint32(0x20,true);tally.off+=dv.getUint32(0x24,true);tally.behind+=dv.getUint32(0x28,true);tally.outKept+=dv.getUint32(0x2C,true);tally.behKept+=dv.getUint32(0x30,true);tally.over+=dv.getUint32(0x34,true);for(let k=0;k<4;k++)tally.lv[k]+=dv.getUint32(0x38+4*k,true);tally.nf+=dv.getUint32(0x4C,true);tally.rows+=dv.getUint32(0x48,true);};
// (a) D1 frames
for(const [cull,eps] of [[0,1],[1,1],[1,0.25],[0,4],[1,40],[0,0.01]]){
  for(const x of [a,b]){x.d1_new();x.d1_set_rate(12);setcam(x,acam,cull,eps);}
  for(let f=0;f<34;f++){ let ra,rb; for(const x of [a,b]){x.d1_frame(0.5);x.d1_draw_build(1.0);} ra=a.acuity_apply();rb=b.acuity_apply(); if(ra!==rb){console.log("ret differ",ra,rb);process.exit(1);} same(`D1 cull${cull} eps${eps} frame${f}`);tl(a);n++; }
}
// camera perturbations on the D1 scene (zoom, offsets) via the matrix elements
for(let t=0;t<60;t++){
  const sc=Math.exp((rnd()-0.5)*6), dx=(rnd()-0.5)*80, cl=rnd()<0.5?1:0;
  for(const x of [a,b]){ setcam(x,acam,cl,1,(dv)=>{ for(let i=0;i<16;i++){const o=ACU+8+8*i; if(i%4===3||i>=12){} } for(const i of [0,1,2,4,5,6,8,9,10]){const o=ACU+8+8*i;dv.setFloat64(o,dv.getFloat64(o,true)*sc,true);} const o=ACU+8+8*12; dv.setFloat64(o,dv.getFloat64(o,true)+dx*0.01,true); dv.setFloat64(ACU+0x98,dv.getFloat64(ACU+0x98,true)*sc,true);}); }
  const ra=a.acuity_apply(),rb=b.acuity_apply(); if(ra!==rb){console.log("ret differ pert",ra,rb);process.exit(1);} same("D1 pert "+t);tl(a);n++;
}
// (b) synthetic marks
const SRC=0x1000000;
function fillRecords(x,cnt,kinds,nastyP){const dv=new DataView(x.memory.buffer);return dv;}
function gen(cnt,spec){ const buf=new Uint8Array(cnt*52),dv=new DataView(buf.buffer);
  for(let i=0;i<cnt;i++){const o=i*52;
    const sc=spec.scale; for(let j=0;j<3;j++)dv.setFloat32(o+4*j,(rnd()-0.5)*sc,true);
    for(let j=0;j<3;j++)dv.setFloat32(o+12+4*j,rnd()<0.1?0:Math.exp((rnd()-0.5)*8)*spec.sz,true);
    for(let j=0;j<3;j++)dv.setFloat32(o+24+4*j,(rnd()-0.5)*sc,true);
    dv.setFloat32(o+36,rnd(),true); for(let j=0;j<4;j++)buf[o+40+j]=rnd()*256;
    dv.setUint32(o+44,rnd()<0.2?1+Math.floor(rnd()*3):0,true);
    buf[o+48]=1+Math.floor(rnd()*10); buf[o+49]=0; buf[o+50]=Math.floor(rnd()*4); buf[o+51]=Math.floor(rnd()*256);
    if(rnd()<spec.nasty){const j=Math.floor(rnd()*9);dv.setUint32(o+4*j,[0x7fc00000,0x7f800000,0xff800000][Math.floor(rnd()*3)],true);} }
  return buf; }
for(let t=0;t<500;t++){
  const spec={scale:Math.exp(rnd()*9),sz:Math.exp((rnd()-0.5)*6),nasty:rnd()<0.4?0.05:0};
  const cnts=[Math.floor(rnd()*600),Math.floor(rnd()*300),t%7===0?Math.floor(rnd()*2600):Math.floor(rnd()*50),Math.floor(rnd()*40)];
  if(t%40===39) cnts[0]=2600;
  const bufs=cnts.map(c=>gen(c,spec));
  const cull=rnd()<0.5?1:0, eps=[1,0.5,3,0.05][t&3];
  const pert=(dv)=>{const s=Math.exp((rnd()-0.5)*4);for(let i=0;i<16;i++){const o=ACU+8+8*i;dv.setFloat64(o,dv.getFloat64(o,true)*(i<12&&i%4!==3?s:1)*(1+(rnd()-0.5)*0.4),true);}dv.setFloat64(ACU+0x98,dv.getFloat64(ACU+0x98,true)*s,true);if(t%3===0){for(const i of [12,13,14])dv.setFloat64(ACU+8+8*i,(rnd()-0.5)*(t%2?0.05:2),true);dv.setFloat64(ACU+8+8*15,(rnd()-0.3)*30,true);}dv.setFloat64(ACU+0x100+8,rnd()*50,true);dv.setFloat64(ACU+0x100+32+16,rnd()*50,true);};
  const st=seed; 
  const rr=[];
  for(const x of [a,b]){ seed=st; x.d1_new(); setcam(x,acam,cull,eps,pert); let off=SRC; const srcs=[]; for(let k=0;k<4;k++){ new Uint8Array(x.memory.buffer,off,bufs[k].length).set(bufs[k]); srcs.push(off); off+=bufs[k].length+64; }
    rr.push(x.acuity_test_build(srcs[0],cnts[0],0x52000100n,srcs[1],cnts[1],0x52000101n,srcs[2],cnts[2],0x52000100n,srcs[3],cnts[3],0x52000102n)); }
  if(rr[0]!==rr[1]){console.log("ret differ synth",rr);process.exit(1);} same("synth "+t);tl(a);n++;
}
console.log(JSON.stringify(tally));console.log("acuity equivalent on",n,"frames/cases; whole memory byte-identical (cache bytes excepted)");
