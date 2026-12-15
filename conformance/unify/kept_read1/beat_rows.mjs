// KEPT-READ-1, before the stake: the beat quasi-energy and group velocity (per frame) at the rule rows' momenta. Arithmetic on the spine's walk. node beat_rows.mjs > beat_rows.out
const frame=[[[0,1],[1,1],[2,2],[1,1],[0,1]],[[1,1],[2,1],[0,2],[2,1],[1,1]],[[2,1],[0,1],[1,2],[0,1],[2,1]]];
const beat=[...frame[0],...frame[1],...frame[2]];
const tmul=(p,q)=>[p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3],p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1],p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot=(a,t)=>{const r=[Math.cos(t),0,0,0];r[a+1]=Math.sin(t);return r;};
const W=(k,l)=>l.reduce((w,[a,n])=>tmul(rot(a,n*k[a]/2),w),[1,0,0,0]);
const om=(k)=>Math.acos(Math.max(-1,Math.min(1,W(k,beat)[0])));
const P=Math.PI, d=1e-6;
for (const [nm,k] of [['fast+',[0,P/8,0]],['fast-',[0,-P/8,0]],['third+',[P/4,P/4,0]],['third-',[P/4,-P/4,0]],['rest',[P/2,0,P/2]]]) {
  const v=[0,1,2].map(a=>{const kp=[...k],km=[...k];kp[a]+=d;km[a]-=d;return (om(kp)-om(km))/(2*d)/3;});
  console.log(nm, 'cos_b', W(k,beat)[0].toFixed(6), 'omega_b/pi', (om(k)/P).toFixed(6), 'v per frame', v.map(x=>x.toFixed(6)).join(','));
}
