const th=Math.PI/24;
const keep=q=>Math.cos(th/2)**2/3+(2/3)*(Math.cos(th/2)**2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q));
const g8=64*8.79615370829812e-4;
for(const q of [-1/3,0,1/3,2/3])console.log(q,keep(q),6*(1-keep(q)));
const k=q=>6*(1-keep(q)); const X0=g8-k(-1/3);
console.log('X0',X0,g8/k(-1/3));
for(const q of [0,1/3,2/3]){const f=[k(q)*g8/k(-1/3)/g8, (k(q)+X0)/g8,(k(q)-3*q*X0)/g8,(k(q)+9*q*q*X0)/g8];console.log(q,f.map(x=>x.toFixed(6)).join(' '));}
const kn=6*(1-Math.cos(th/2)**2), kp=6*(1-(Math.cos(th/2)**2*Math.cos(-2*th/3)+0.5*Math.sin(th)*Math.sin(-2*th/3)));
console.log(kn,kp,kn/k(-1/3),kp/k(-1/3),(kp+X0)/g8,kp/g8);
console.log(0.675208*g8-kn,0.675208*g8-k(-1/3),1.210776*g8-k(-1/3),1.210776*g8-kp);
console.log(Math.sqrt(0.455906),Math.sqrt(1.129288*1.298144),Math.sqrt(0.063574*0.098517),Math.sqrt(0.098517*0.34053));
console.log(Math.sin(Math.PI/8)**2,Math.sin(3*th)**2, Math.sin(Math.PI/8)**2/Math.sin(3*th)**2);
