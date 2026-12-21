const th=Math.PI/24, c2=Math.cos(th/2)**2;
const kp=q=>c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q);
const kx=q=>c2/3+2/3*kp(q);
const qs=[-1/3,0,1/3,2/3];
const cnt=q=>6*(1-kx(q));
console.log('keep_x', qs.map(q=>kx(q).toFixed(10)).join(' '), ' keep_perp(-1/3)', kp(-1/3).toFixed(10), ' keep_n', c2.toFixed(10));
console.log('g_count', qs.map(q=>cnt(q).toFixed(7)).join(' '), ' ratios', qs.map(q=>(cnt(q)/cnt(-1/3)).toFixed(4)).join(' '));
const g8=0.056295, cross0=g8-cnt(-1/3);
console.log('run/count at L=8', (g8/cnt(-1/3)).toFixed(4), ' cross at q=-1/3', cross0.toExponential(4));
const sc={ 'cross prop. count':q=>cross0*cnt(q)/cnt(-1/3), 'cross prop. q^2':q=>cross0*9*q*q, 'cross prop. q':q=>cross0*(-3*q), 'cross constant':q=>cross0 };
for(const [n,f] of Object.entries(sc)) console.log(n.padEnd(18), [0,1/3,2/3].map(q=>((cnt(q)+f(q))/g8).toFixed(4)).join(' '));
// AXIS sensitivity: n-axis single-pulse count equal to x's (BLIND); n-axis cross fraction f
for (const f of [-0.114,-0.05,0,0.01,0.02]) console.log('AXIS c with n-axis cross fraction',f, ((cnt(-1/3)*(1+f))/g8).toFixed(4));
// second-order expansion of 1-keep_x
const so=q=>th*th*(0.25-2*q/3+4*q*q/3); console.log('2nd order 1-keep_x', qs.map(q=>so(q).toExponential(4)).join(' '), ' exact', qs.map(q=>(1-kx(q)).toExponential(4)).join(' '));
// AXIS plant
const k6p=(q)=>Math.cos(3*th)**2*Math.cos(12*th*q)+0.5*Math.sin(6*th)*Math.sin(12*th*q);
const lx6=1-(Math.cos(3*th)**2/3+2/3*k6p(-1/3)), ln6=Math.sin(3*th)**2; console.log('AXIS plant', ln6.toFixed(7), lx6.toFixed(7), (ln6/lx6).toFixed(4));
// MIRROR interpolants: F(x) at x = theta*q/(pi/72): x=-24,-6,-1,0,2
const off=2.3542e-3, F={'-24':6.1982e-4-off,'-6':4.9063e-3-off,'-1':2.6313e-3-off,'0':0,'2':2.0581e-3-off};
console.log('F seen', JSON.stringify(Object.fromEntries(Object.entries(F).map(([k,v])=>[k,v.toExponential(4)]))));
function solve(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];for(let j=0;j<n;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=i;k<=n;k++)A[j][k]-=f*A[i][k];}}return A.map((r,i)=>r[n]/r[i]);}
function fit(xs,deg){const A=xs.map(x=>Array.from({length:deg},(_,k)=>x**(k+1)));const c=solve(A,xs.map(x=>F[String(x)]));return x=>c.reduce((s,ck,k)=>s+ck*x**(k+1),0);}
const lin=x=>F['2']*x/2;
const q2=fit([-1,2],2), c3=fit([-6,-1,2],3), c4=fit([-24,-6,-1,2],4);
for(const [n,f] of [['line through 0 and 2',lin],['quadratic -1,0,2',q2],['cubic -6,-1,0,2',c3],['quartic -24,-6,-1,0,2',c4]]) console.log(n.padEnd(24),'F(+1)',f(1).toExponential(4),' m',(f(1)/F['-1']).toFixed(4),' W3(d32,on)',(off+f(1)).toExponential(5));
console.log('NONE needs F(+1) >', (-0.345*F['-1']).toExponential(3), '; SAME needs F(+1) >=', (0.5*F['-1']).toExponential(3));
// estimate 1 (theta two-term)
{const s1=F['-1'], s6=F['-6']; const b=(s6-6*s1)/30, a=s1-b; console.log('estimate 1: odd',a.toExponential(4),'even',b.toExponential(4),'m',((-a+b)/(a+b)).toFixed(4),'W3',(off-a+b).toExponential(5));}
// G-TC3 plant at L=16 (two-term from theta, 6 theta) and the L=12 shift
{const s1=2.0857e-5-1.2317e-5, s6=1.1234e-4-1.2317e-5; const b=(s6-6*s1)/30, a=s1-b; console.log('q12a L=16: shift',s1.toExponential(4),'odd',a.toExponential(4),'even',b.toExponential(4),'plant difference 2*odd',(2*a).toExponential(4)); console.log('q12a L=12 shift', (5.5543e-5-4.2402e-5).toExponential(4));}
// G-TC6 on m
for (const m of [-0.786,-1]) console.log('delta m at m=',m, (2*1.2e-12/2.771e-4*(1+Math.abs(m))).toExponential(3));
// G-TR8
console.log('G-TR8', 4e-13*Math.sqrt(470596), ' on g', (2.75e-10*343).toExponential(2));
console.log('cost L=14', (3.4*(343/64)**3).toFixed(0),' s; full box per-chi factor', ((2744/343)**2).toFixed(0), '; full box L=14 odd-class plant ~', (3.4*(343/64)**3*64/3600).toFixed(1),' h');
