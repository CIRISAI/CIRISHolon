const P=(n,...v)=>console.log(n.padEnd(40),...v);
const lP=1.616255e-35, K=4*Math.sqrt(Math.log(2))/3;
const cell=K*lP, frame=5.984677e-44, c=299792458;
P('K',K); P('cell',cell); P('frame via cell/c',cell/c);
const km=1000/cell; P('km cells',km); P('face',km*km); P('cube',km**3);
const fps=1/frame; P('fps',fps); P('60Hz frame',fps/60);
P('cellframes face/s',km*km*fps); P('hops',5*km*km*fps); P('cube cf',km**3*fps);
P('face bytes',km*km*8*192); P('/module',km*km*8*192/35979264);P('cube bytes',km**3*8*192);
const rate=15*54**3*4/0.0984; // guess
P('rate guess (side54^3 *? )',rate);
const rate2=2.430e7; P('frame face s',km*km*5*8/ rate2 ); P('*sites?',0);
// sites per cell 8 ; hops 5 per frame
const T=km*km*8*5/rate2; P('face frame s (8 sites,5hops)',T); const age=7.2749e60*frame; P('age s',age, ); P('ages',T/(7.2749e60*frame)); P('age Gyr',age/3.15576e16);P('ages by frames',T/(7.2749e60*frame));
P('ages vs 5.984677e-44',T/ (7.2749e60*frame));
P('beats i32 s',2147483647*3*frame); P('rd_hop max', 2147483647/5*frame);
P('hop max alt',2147483647*frame/ (5)); 
for (const L of [1,0.25,3.3333]) {P('tier '+L, Math.log(L/cell)/Math.log(3));}
P('tier km',Math.log(km)/Math.log(3));
P('by mark 1m',Math.log(1/(cell/2))/Math.log(3));
const t=(j)=>{const w=cell*3**j; const sites=1000/(w/2); P('tier'+j+' cell m',w); P(' sites across',sites); P(' face B',sites*sites*192);P(' cube B',sites**3*192);
 const frames60=fps/60/3**j; P(' tframes/60Hz',frames60); const hops=15; // per tier-frame hop count ?
 const perhop=sites*sites*1/rate2; P(' s/hop face',perhop); P(' days face',perhop*frames60*5/86400);P(' yrs cube',sites**3/rate2*frames60*5/3.15576e7);
 const k=2*Math.PI/1000; const kc=k*w; P(' k*cell',kc); const r=kc/2; P(' r(half?)',r, ); P(' 30.956 r^3 (r=kc)',30.956*kc**3);P(' 30.956 (kc/2)^3',30.956*(kc/2)**3);
 const S=0.26026; const dr=(S/6)*kc**3; P(' drift/tf',dr);P(' per drawn',dr*frames60);P(' per s',dr*frames60*60);
 P(' lam 1rad',2*Math.PI/ ((6/S/frames60)**(1/3)/w) );};
[72,73,74].forEach(t);
P('tier 79',0);
P('Pa',998.2*9.80665*1000);P('atm',998.2*9.80665*1000/101325);
P('500m',998.2*9.80665*500);
// water
const slabs=1000e10/18.630983; P('1km/slab',slabs, Math.log10(slabs));
const el=1000e10/6.2103; P('km/elem',el,Math.log10(el),Math.log(el)/Math.log(3));
const N=33.4e27*1e9; P('molecules',N); P('slabs',N/144); P('elements',N/8);
P('bytes',N*448); P('wasm',N*448/2**32); P('4GiB mols',2**32/448, (2**32/448/33.4e27)**(1/3)*1e9);
P('sec steps',1/2.5e-15); P('yrs ref',4e14*0.5895e-3/3.15576e7); P('kern',4e14*1.334e-3/3.15576e7, 4e14*1.6411e-3/3.15576e7);
P('km3 ref',N/144*4e14*0.5895e-3); P('km3 kern',N/144*4e14*1.6411e-3);P('km3 0.5',N/144*4e14*0.5e-3);
P('ratio kernel/ref',1.334/0.5895, 1.6411/0.5895);
P('eta ratio',1.002e-3/4.4e-4);
const k1=2*Math.PI/18.630983; P('k1',k1);
const nu=1.003e-6; const dec=(kk)=>1/(nu*kk*kk); P('decay k1 fs',dec(k1*1e10)*1e15); const kk=2*Math.PI/1000; P('decay km s',dec(kk),dec(kk)/3.15576e7); P('ratio',dec(kk)/dec(k1*1e10));
P('Re',1*1000/nu); P('kolmo',1000*(1e9)**(-0.75), 1000*(1e9)**(-0.75)/6.2103e-10);
P('wave ratio',k1*1e10/kk);
P('waters req',8000/144,67000/144);
P('kmworld cols',1000/256, 256*256);
P('mpa/ 500', 998.2*9.80665*500/1e6);
P('mem',(35979264+32047104), (35979264+32047104)/2**32*100);
P('pages',549*65536,489*65536);
P('check',8*1641.1e-6*1e3, 8*1333.7e-6*1e3);
P('wall s 64',64*1.3337e-3*1e3,64*1.6411e-3*1e3,240*1.3337,240*1.6411);
P('wall 8/s',8*8*1.3337,8*8*1.6411);
P('phone',6*10.67,6*13.13,6*4.72,6*4.0);
P('hop wall 60',60*0.211,60*7.33,60*0.505,60*7.327);
P('side54 hop rate throttle',1000/(7.327*6));
P('span decades',Math.log10(1000/cell), Math.log10(27)+0, Math.log10(18.631/0.957));
P('slab vs 3.333m',3.3333/18.630983e-10, Math.log(3.3333/18.630983e-10)/Math.log(3));
P('visc fluid',0.036*0);
// old fluid
P('nu old', 0 );
P('g',343.75/9.80665, 22*1000/64 );
P('vox',1000/64);
P('column',3e31/33.4e27/1e-18, 3e31/33.4e27); P('ratio',N/3e31);
P('8nm',33.4*512,'35000 L',(35000/33.4)**(1/3));
P('base77',cell*3**77, cell*3**77*9, cell*3**77/c);
const w=(q)=>Math.acos(Math.cos(q[0])*Math.cos(q[1])*Math.cos(q[2]));
const L=884.0, q=2*Math.PI/9; P('w110', w([q,q,0])/ (Math.hypot(q,q)) , w([q,q,q])/Math.hypot(q,q,q));
P('1km/ face width 4.844e-34', 27*cell);
P('km in boxes',1000/(27*cell));
P('pixel cells',km/1000,km/4000);
P('wave short of c',  (0.26026/6)*(2*Math.PI*cell/625)**2);
