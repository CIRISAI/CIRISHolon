// TAGGED-RETURN-1 draft 3 arithmetic: no kernel, closed forms and the replayed seen values only.
const th=Math.PI/24, c2=Math.cos(th/2)**2;
const keep=q=>c2/3+(2/3)*(c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q));
const keepPerp=q=>c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q);
const qs=[-1/3,0,1/3,2/3];
for(const q of qs) console.log('q',q.toFixed(4),'keep',keep(q).toFixed(13),'g_count',(6*(1-keep(q))).toFixed(7));
const g8=64*8.79615370829812e-4; console.log('g(8)',g8);
const gc=q=>6*(1-keep(q));
const X0=g8-gc(-1/3); console.log('X0',X0.toExponential(5),'ratio',(g8/gc(-1/3)).toFixed(6));
// RATE edges
const band_lo=0.860*gc(-1/3), band_hi=0.901*gc(-1/3);
console.log('count band',band_lo.toFixed(6),band_hi.toFixed(6),'point',gc(-1/3).toFixed(6));
console.log('tenth of band low (new CLOSED edge)',(band_lo/10).toPrecision(6),' tenth of point (old 0.0064?)',(gc(-1/3)/10).toPrecision(6));
console.log('RATE inner edges',Math.sqrt(0.063574*0.098517).toFixed(5),Math.sqrt(0.098517*0.34053).toFixed(5));
// AXIS KEPT: numerator single pulses keep cos^2(theta/2) along n
const gn=6*(1-c2); console.log('g_count along n',gn.toFixed(7));
for(const [lab,Xn] of [['none',0],['X0',X0],['count-prop',X0*gn/gc(-1/3)],['-X0 (opposite sign)',-X0]]) console.log('KEPT c with cross',lab,((gn+Xn)/g8).toFixed(6));
const edgeKB=Math.sqrt(0.455906*1); console.log('KEPT/BLIND edge',edgeKB.toFixed(6));
const XnMax=edgeKB*g8-gn; console.log('largest cross part along n that keeps KEPT',XnMax.toExponential(5),'in units of |X0|',(XnMax/Math.abs(X0)).toFixed(3));
const XnBlindTop=1.210776*g8-gn; console.log('cross part along n that reaches ACROSS edge',XnBlindTop.toExponential(5),(XnBlindTop/Math.abs(X0)).toFixed(3));
// ACROSS
const kp=keepPerp(-1/3); console.log('keep perp at -1/3',kp.toFixed(10),'count across',(6*(1-kp)).toFixed(7));
console.log('ACROSS cells',((1-kp)/(1-keep(-1/3))).toFixed(6),((6*(1-kp)+X0)/g8).toFixed(6),(6*(1-kp)/g8).toFixed(6));
console.log('BLIND no cross along n',(gc(-1/3)/g8).toFixed(6),'edge BA',Math.sqrt(1.129288*1.298144).toFixed(6));
// four cross forms on C0, CP, c2
for(const q of [0,1/3,2/3]) { const forms={count:X0*gc(q)/gc(-1/3),const:X0,q:X0*q/(-1/3),q2:X0*q*q/(1/9)}; console.log('q',q.toFixed(3),Object.entries(forms).map(([k,X])=>k+' '+((gc(q)+X)/g8).toFixed(6)).join('  ')); }
// bar derivations
const R=8.79615370829812e-4, eps=1e-10;
for(const c of [1,1.481024,1.490279,1.210776]) console.log('c bar at',c,((eps/R)*(1+c)).toExponential(3));
console.log('343 eps',343*eps);
// WAVE bar: R at L=14 seen: g>=0.0547 -> R=0.0547/343
console.log('w bar',(eps/(2*0.0547/343)).toExponential(3));
console.log('1-cos(4pi/7)',(1-Math.cos(4*Math.PI/7)).toFixed(7),'sin^2(3theta)',(Math.sin(3*th)**2).toFixed(7));
