// The remainder, by hand. Node only.
const ln=Math.log, sqrt=Math.sqrt;
// 1. where the join closes: r(tan beta) from FRAME_CHECKS1 (1.8899 at 48.9, 1.4512 at 50, 0.6367 at 55)
const P=[[48.9,ln(1.8899)],[50,ln(1.4512)],[55,ln(0.6367)]];
const lin=50+5*P[1][1]/(P[1][1]-P[2][1]);
const x1=-1.1,x2=5,f0=P[1][1],f1=P[0][1]-f0,f2=P[2][1]-f0; const c=(f2/x2-f1/x1)/(x2-x1), b=f1/x1-c*x1;
const root=(-b-sqrt(b*b-4*c*f0))/(2*c);
console.log('join closes (r = 1) at tan beta',lin.toFixed(2),'(straight line in ln r),',(50+root).toFixed(2),'(parabola through the three points)');
// 2. the rule's speeds, both signs: g = 1 - v, mass 1/g^2 in units of the lightest (g = 2)
for(const [name,v] of [['fast, against the read',-1],['period 3 or 6, against',-1/sqrt(3)],['at rest',0],['period 3 or 6, with',1/sqrt(3)],['fast, with the read',1]]){
  const g=1-v; console.log(name.padEnd(26),'g',g.toFixed(4),' mass',g===0?'unbounded':(4/(g*g)).toFixed(4));}
// 3. the democratic matrix: quark and lepton mixing at rank one
const s=1/sqrt(3); console.log('heavy direction (1,1,1)/sqrt3: each copy holds',(s*s).toFixed(4),'of the heavy family');
console.log('democratic mixing (Fritzsch and Xing): sin^2 theta_23 = 2/3 =',(2/3).toFixed(4),' sin^2 theta_12 = 1/2, theta_13 = 0 ; measured 0.561(15) or 0.45, 0.307(12), 0.0220(6)');
console.log('quarks: up and down read by the same read, mixing matrix = identity; measured angles 0.2250, 0.0418, 0.0037');
// 4. the join: four times the keystone washout
console.log('4 x 0.74466 =',(4*0.74466).toFixed(4),' band 2.02450 to 4.04901 ; twice 104.574 =',(2*104.574).toFixed(3),'GeV, band 172.426 to 243.847, join 205.050');
