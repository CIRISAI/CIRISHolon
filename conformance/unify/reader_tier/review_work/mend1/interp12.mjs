// Interpolants of the J = 1/2 shift g(t), t = theta*q in units of pi/72, L = 16, beat 1,
// assuming the theta*q form (seen to 1.1e-3 of the shift). Seen points only.
const free=1.23167410492897e-5;
const pts={'-24':1.8709e-4-1.2317e-5,'-6':1.1234e-4-1.2317e-5,'-3':3.85638e-5,'-2':2.17263e-5,'-1':2.08571609795857e-5-free,'0':0,'2':1.23476587818897e-5-free};
function lagr(xs,x){ let s=0; for(let i=0;i<xs.length;i++){ let l=1; for(let j=0;j<xs.length;j++) if(j!==i) l*=(x-xs[j])/(xs[i]-xs[j]); s+=l*pts[xs[i]]; } return s; }
const sets=[[-1,0,2],[-2,-1,0,2],[-3,-2,-1,0,2],[-6,-3,-2,-1,0,2],[-24,-6,-3,-2,-1,0,2],[-2,-1,0],[-3,-2,-1,0],[-1,0],[-6,-1,0],[-3,-1,0,2],[-6,-2,-1,0,2]];
const gm=pts['-1'];
console.log('g(-1) =',gm.toExponential(6),' g(2) =',pts['2'].toExponential(4));
for(const xs of sets){ const g1=lagr(xs.map(Number),1); console.log(('['+xs.join(',')+']').padEnd(22),'g(+1) =',g1.toExponential(4),' m =',(g1/gm).toFixed(4),' W3(image) =',(free+g1).toExponential(4)); }
