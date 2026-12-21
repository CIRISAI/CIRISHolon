// Paper arithmetic for the mends: no kernel, no staked point.
const th=Math.PI/24, c2=Math.cos(th/2)**2;
const perp=q=>c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q);
const keep=q=>c2/3+(2/3)*perp(q);
const gc=q=>6*(1-keep(q));
const grun=0.0562953837331079; // g at L = 8, q = -1/3, replay (seen)
const X0=grun-gc(-1/3);
console.log('keep',[-1/3,0,1/3,2/3].map(q=>keep(q).toPrecision(13)).join(' '));
console.log('g_count',[-1/3,0,1/3,2/3].map(q=>gc(q).toPrecision(7)).join(' '));
console.log('X0',X0.toPrecision(6),' run/count',(grun/gc(-1/3)).toPrecision(6));
const forms={count:q=>X0*gc(q)/gc(-1/3), q2:q=>X0*q*q*9, const:q=>X0, lin:q=>X0*(-3*q)};
for(const [name,X] of Object.entries(forms)){
  const c=q=>(gc(q)+X(q))/grun;
  console.log(name.padEnd(6),'C0',c(0).toFixed(6),'CP',c(1/3).toFixed(6),'C2',c(2/3).toFixed(6));
}
const C0lo=(gc(0)+X0)/grun, C0hi=gc(0)/grun;
const CPlo=(gc(1/3)+X0)/grun, CPhi=(gc(1/3)-X0)/grun;
console.log('C0 band',C0lo.toFixed(6),C0hi.toFixed(6),'edge',Math.sqrt(C0hi).toFixed(6),'upper',(1/Math.sqrt(C0hi)).toFixed(6),'zero edge',(C0lo/10).toFixed(6));
console.log('CP band',CPlo.toFixed(6),CPhi.toFixed(6),'edge',Math.sqrt(CPhi).toFixed(6),'upper',(1/Math.sqrt(CPhi)).toFixed(6));
console.log('swap rows C0',(1/C0hi).toFixed(4),(1/C0lo).toFixed(4),' CP',(1/CPhi).toFixed(4),(1/CPlo).toFixed(4));
// AXIS
const kn=c2, gkn=6*(1-kn), gperp=6*(1-perp(-1/3));
const kept=[ (gkn+X0)/grun, gkn/gc(-1/3), gkn/grun ];
const blind=[ 1, gc(-1/3)/grun ];
const across=[ gperp/gc(-1/3), (gperp+X0)/grun, gperp/grun ];
console.log('AXIS kept',kept.map(x=>x.toFixed(6)).join(' '),' blind',blind.map(x=>x.toFixed(6)).join(' '),' across',across.map(x=>x.toFixed(6)).join(' '));
console.log('AXIS edges',Math.sqrt(kept[2]*1).toFixed(6),Math.sqrt(blind[1]*across[0]).toFixed(6));
console.log('held',(1-Math.cos(6*th/2)**2).toFixed(7),' x-axis six',(1-keep6()).toFixed(7));
function keep6(){ const t=6*th, c=Math.cos(t/2)**2; const p=c*Math.cos(2*t*(-1/3))+0.5*Math.sin(t)*Math.sin(2*t*(-1/3)); return c/3+2*p/3; }
console.log('AXIS plant',((1-Math.cos(3*th)**2)/(1-keep6())).toFixed(6), ' sin^2(3th)',(Math.sin(3*th)**2).toFixed(7));
// second-order
console.log('2nd order 1-keep at -1/3',(th*th*(1/4+2/9+4/27)).toExponential(4),' exact',(1-keep(-1/3)).toExponential(4));
// bars
const R0=8.79615370829812e-4, eps=1e-10;
for(const c of [1,1.4811,1.4902,1.2108,4]) console.log('dc at c =',c,((eps/R0)*(1+c)).toExponential(3));
console.log('dg L14',(343*eps).toExponential(3),' dw',(eps/(2*0.0547/343)).toExponential(3));
// RATE
console.log('AREA',(grun*14/8).toFixed(6),' L16 side cell',(grun*16/8).toFixed(4),' edges',Math.sqrt(gc(-1/3)*grun*14/8).toFixed(5),Math.sqrt(grun*14/8*0.34053).toFixed(5),' upper HELD',(0.34053**2/Math.sqrt(grun*14/8*0.34053)).toFixed(4));
console.log('run over count rows',(0.860*gc(-1/3)).toFixed(6),(0.901*gc(-1/3)).toFixed(6));
console.log('WAVE plant R(y1)',(1-Math.cos(4*Math.PI/7)).toFixed(4),' edges',0.05,Math.sqrt(0.5).toFixed(4));
console.log('G-TR7 plant',(2*4.51352413201951e-5).toExponential(4));
console.log('G-TR9 plant miss',(keep(0)-keep(-1/3)).toExponential(3));
