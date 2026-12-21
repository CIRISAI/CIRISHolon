// Derived tables from the printed runs (arithmetic on the .out files only).
import {readFileSync,existsSync} from 'node:fs';
const load=f=>existsSync(f)?readFileSync(f,'utf8').trim().split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l)):[];
const e=(x,d=3)=>x===null||x===undefined||!Number.isFinite(x)?'  -  ':x.toExponential(d);
const t1=load('transverse1_places_amend.out'), t2=load('transverse2_places_amend.out'), t3=load('transverse3_places_amend.out');
console.log('## A. pair additivity of the contact-added one-beat response, L=4 (transverseReturn), added(N=3)/added(N=2), imSecond(N=3)/imSecond(N=2); pairs 3/1');
for(const [a,b] of [[0,1],[1,2],[2,0]]) {
  const g=N=>t3.find(r=>r.L===4&&r.N===N&&r.axis===a&&r.transverse===b&&r.beat===1);
  console.log(a,b,'added',e(g(2).added),e(g(3).added),'ratio',(g(3).added/g(2).added).toFixed(4),'| imSecond',e(g(2).imSecond),e(g(3).imSecond),'ratio',(g(3).imSecond/g(2).imSecond).toFixed(4));
}
console.log('## B. density series, exact tensor (current), one beat: added/(N(N-1)) and imSecond/(N(N-1)) times L^3  [per label, per unit partner density, site^3]');
for(const L of [2,3,4,6]) for(const [a,b] of [[0,1],[1,2],[2,0]]) {
  const rows=t1.filter(r=>r.L===L&&r.axis===a&&r.transverse===b&&r.beat===1&&r.N>1);
  console.log('L',L,'axes',a,b,rows.map(r=>`N=${r.N}: ${e(r.added*L**3/(r.N*(r.N-1)))} | ${e(r.imSecond*L**3/(r.N*(r.N-1)))}`).join('   '));
}
console.log('## C. two labels, one beat, box series (transverseReturn): added*L^3/2 and imSecond*L^3/2 per label per unit partner density; relative added/free');
for(const r of t2) console.log('L',r.L,'q',(2*Math.PI/r.L).toFixed(4),'axes',r.axis,r.transverse,'density',e(r.density),'added*L3/2',e(r.added*r.L**3/2),'imSecond*L3/2',e(r.imSecond*r.L**3/2),'added/free',e(r.added/r.freeAnalytic));
console.log('## C2. orientation sum of added*L^3/2 (three cyclic axis pairs) per L');
for(const L of [4,6,8,10,12,14,16,18,20,22,24]) { const rows=t2.filter(r=>r.L===L); console.log('L',L,'sum added*L3/2',e(rows.reduce((s,r)=>s+r.added*L**3/2,0)),'sum imSecond*L3/2',e(rows.reduce((s,r)=>s+r.imSecond*L**3/2,0))); }
console.log('## D. cumulative current, free period one beat (L=3,6): added/free against beats, and Gamma from -3*added/(free*(t-1/t))');
for(const L of [3,6]) for(const [a,b] of [[0,1],[1,2],[2,0]]) for(const N of [2,3]) {
  const rows=t1.filter(r=>r.L===L&&r.N===N&&r.axis===a&&r.transverse===b);
  if(rows.length) console.log('L',L,'N',N,'axes',a,b,rows.map(r=>`t=${r.beat}: ${e(r.added/r.freeN)}${r.beat>1?' G='+e(-3*r.added/(r.freeN*(r.beat-1/r.beat))):''}`).join('  '));
}
console.log('## E. time-resolved correlator: R(t)=ReC/free, loss=-ln R, kappa=loss*L^3/((N-1) t) [site^3/beat], and -ln(survival)');
for(const f of ['corr_a_places_amend.out','corr_b_places_amend.out','corr_c_places_amend.out','corr_d_places_amend.out','corr_e_places_amend.out']) for(const r of load(f)) {
  if(r.ms!==undefined||r.t===0) continue;
  const free=r.L===2?r.N:r.free;            // at L=2 cos^2 = 1: C(0) = N
  if(Math.abs(free)<1e-9) continue;
  const R=r.re/free, loss=-Math.log(Math.abs(R));
  if(r.t<=8||r.t%4===0) console.log(f,'N',r.N,'L',r.L,'axes',r.axis,r.transverse,'t',r.t,'R',R.toFixed(8),'ImC/C0',e(r.im/Math.abs(r.L===2?r.N:r.N/2)),'loss',e(loss),'kappa',e(loss*r.L**3/((r.N-1)*r.t)),'-ln surv',e(-Math.log(r.survival)));
}
