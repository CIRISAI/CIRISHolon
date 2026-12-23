import fs from 'fs';
const p = process.argv[2];
const lines = fs.readFileSync(p,'utf8').split('\n').filter(l=>l && !l.startsWith('#'));
const head = lines[0].trim().split(/\s+/).map(Number);
const [side, floor, ceil, n] = head;
const M=[15.9994,1.008,1.008], mt=(15.9994+1.008)+1.008;
const oz=[], cz=[], cvx=[], cvy=[], cvz=[];
for (let m=0;m<n;m++){ const x=lines[1+m].trim().split(/\s+/).map(Number);
  oz.push(x[2]); cz.push((M[0]*x[2]+M[1]*x[5]+M[2]*x[8])/mt); cvx.push(x[9]); cvy.push(x[10]); cvz.push(x[11]); }
const top=Math.max(...oz), bot=Math.min(...oz);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const zbar=mean(cz), varz=mean(cz.map(z=>(z-zbar)**2));
console.log({side, floor, ceil, n, top, bot, span: top-bot, zbar, sd: Math.sqrt(varz), h_uniform: Math.sqrt(12*varz), comMin: Math.min(...cz), comMax: Math.max(...cz)});
const A=side*side; const amu_A3_to_kgm3=1.66053906660e-27/1e-30;
const band = oz.filter(z=> z< top-4.0 && z> top-9.0).length;
console.log('record bulk band (top-9, top-4):', band, 'molecules; density', (band*mt/(A*5.0))*amu_A3_to_kgm3, 'kg/m3; number', band/(A*5.0));
console.log('areal mass', 144*mt/A, 'amu/A2 =', 144*mt/A*1.66053906660e-27/1e-20, 'kg/m2');
console.log('h_eq if rho=997:', 144*mt/A*1.66053906660e-27/1e-30/997, 'A');
// histogram of COM z in 1 A bins
const h={}; for(const z of cz){const b=Math.floor(z); h[b]=(h[b]||0)+1;} console.log(Object.keys(h).map(Number).sort((a,b)=>a-b).map(b=>`${b}:${h[b]}`).join(' '));
// thermal: T from COM + rot? just COM translational
const ktr = 0.5*mt*mean(cvx.map((v,i)=>v*v+cvy[i]**2+cvz[i]**2))/100; // kJ/mol per molecule
console.log('COM translational T', 2*ktr/(3*0.0083144626));
console.log('momentum', mt*cvx.reduce((a,b)=>a+b), mt*cvy.reduce((a,b)=>a+b), mt*cvz.reduce((a,b)=>a+b));
