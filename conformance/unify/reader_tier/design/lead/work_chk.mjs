const th=Math.PI/24, c2=Math.cos(th/2)**2;
const keep=q=>c2/3+(2/3)*(c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q));
const qs=[-1/3,0,1/3,2/3];
console.log(qs.map(keep));
const gc=qs.map(q=>6*(1-keep(q))); console.log(gc);
const g8=64*8.79615370829812e-4, X0=g8-gc[0]; console.log(g8,X0,g8/gc[0]);
const forms=q=>{const i=qs.indexOf(q);return i};
for(const i of [1,2,3]){const G=gc[i];
 const prop=(1-keep(qs[i]))/(1-keep(-1/3));
 const cst=(G+X0)/g8;
 // prop to q: X(q)=X0*q/(-1/3)
 const pq=(G+X0*qs[i]/(-1/3))/g8;
 const pq2=(G+X0*(qs[i]**2)/(1/9))/g8;
 console.log(qs[i],prop,cst,pq,pq2);}
console.log('edges',Math.sqrt(0.455906),1/Math.sqrt(0.455906),0.326618/10,Math.sqrt(0.450261));
console.log('RATE',Math.sqrt(0.063574*0.098517),Math.sqrt(0.098517*0.34053), g8*14/8, g8*2);
const kperp=c2*Math.cos(2*th*-1/3)+0.5*Math.sin(th)*Math.sin(-2*th/3);
console.log(kperp,6*(1-kperp),(1-kperp)/(1-keep(-1/3)),(6*(1-kperp)-X0)/g8,6*(1-kperp)/g8, Math.sqrt(1.129288*1.298144));
console.log(Math.sin(Math.PI/8)**2, 1-Math.cos(4*Math.PI/7));
console.log(0.860*gc[0],0.901*gc[0]);
// constant etc for AXIS KEPT: n loss 6(1-c2)
console.log(6*(1-c2),(6*(1-c2)+X0)/g8,6*(1-c2)/g8, (6*(1-c2)-X0)/g8);
