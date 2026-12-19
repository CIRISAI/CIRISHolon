const share=J=>((1+J)/2)*Math.log(1+J)+((1-J)/2)*Math.log(1-J);
for (const J of [3.12e-5,3.16e-5,2.913e-5]) console.log('J',J,'nats',share(J).toExponential(4),'bits',(share(J)/Math.LN2).toExponential(4),'ratio bits/6.12e-10',(share(J)/Math.LN2/6.12e-10).toFixed(3));
// J^2/(2 ln2) approx
// Omega_m from 5.36
const Obh2=0.02231, h2=0.45428; console.log('Om',(Obh2*6.36/h2).toFixed(5),'Odm/Ob',5.36,'mDM ADM',(5.36*0.938).toFixed(3));
// Planck 2018: Omega_c h2=0.1200, Omega_b h2 = 0.02237
console.log('Planck ratio',(0.1200/0.02237).toFixed(3));
