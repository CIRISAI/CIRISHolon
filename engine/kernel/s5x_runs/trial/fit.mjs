// trial of x_fit's five steps on the engine's record, in closed forms
import fs from 'node:fs';
const W=new URL('../../../../conformance/water_observatory/',import.meta.url).pathname;
const J=p=>JSON.parse(fs.readFileSync(W+p,'utf8'));
const served=J('compare0/served.json'), rec=J('ct3/wall_ct3.json'), tab=J('ct3/ct_table.json'), brec=J('ct3/smooth/beta.json'), Q=0.23138037211511797;
const lap=(()=>{let t=performance.now();return n=>{const u=performance.now();console.log(`   ${n}: ${(u-t).toFixed(0)} ms`);t=u;};})();
const files=[...fs.readdirSync(W+'field7').filter(f=>/^orient_R(2\.7|2\.9|3\.1|3\.4)_t\d+\.json$/.test(f)).map(f=>'field7/'+f),
  ...fs.readdirSync(W+'field8').filter(f=>/^orient_close_R2\.5_t\d+\.json$|^orient_twist_R(2\.7|3\.0|3\.4)_t\d+\.json$/.test(f)).map(f=>'field8/'+f)];
const dist=(a,b)=>Math.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2);
// the donor's sites as printed stand O, H, H
const cls=(A,B)=>{const oo=[dist(A[0],B[0])],ho=[dist(A[1],B[0]),dist(A[2],B[0]),dist(B[1],A[0]),dist(B[2],A[0])],hh=[dist(A[1],B[1]),dist(A[1],B[2]),dist(A[2],B[1]),dist(A[2],B[2])];return [oo,ho,hh];};
const wall=files.map(f=>{const r=J(f);return {A:r.donor_centers,B:r.acceptor_centers,y:r.e_exch,c:cls(r.donor_centers,r.acceptor_centers)};});
lap('read');
// ---- 1 the walls
const NB=71,bg=i=>(10+i)*0.05, n=wall.length, S=[0,1,2].map(k=>Array.from({length:NB},(_,i)=>wall.map(r=>r.c[k].reduce((s,d)=>s+Math.exp(-bg(i)*d),0))));
const w=wall.map(r=>1/(r.y*r.y)), y=wall.map(r=>r.y); let syy=0; for(let g=0;g<n;g++)syy+=w[g]*y[g]*y[g];
const D=(a,b)=>{let s=0;for(let g=0;g<n;g++)s+=w[g]*a[g]*b[g];return s;};
const dg=S.map(s=>s.map(a=>D(a,a))),v=S.map(s=>s.map(a=>D(a,y))),X=(p,q)=>S[p].map(a=>S[q].map(b=>D(a,b))),x01=X(0,1),x02=X(0,2),x12=X(1,2);
const solve=(M,b)=>{const k=b.length,A=M.map((r,i)=>[...r,b[i]]);for(let c=0;c<k;c++){let p=c;for(let r=c+1;r<k;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(!(Math.abs(A[p][c])>0))return null;[A[c],A[p]]=[A[p],A[c]];for(let r=c+1;r<k;r++){const f=A[r][c]/A[c][c];for(let j=c;j<=k;j++)A[r][j]-=f*A[c][j];}}
  const x=new Array(k);for(let i=k-1;i>=0;i--){let s=A[i][k];for(let j=i+1;j<k;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i];}return x;};
const nn=(M,b)=>{let act=b.map((_,i)=>i);while(act.length){const x=solve(act.map(i=>act.map(j=>M[i][j])),act.map(i=>b[i]));if(!x)return null;let k=-1,m=0;x.forEach((u,i)=>{if(u<m){m=u;k=i;}});if(k<0){const o=b.map(()=>0);act.forEach((i,j)=>o[i]=x[j]);return o;}act.splice(k,1);}return b.map(()=>0);};
let best=[Infinity];
for(let i=0;i<NB;i++)for(let j=0;j<NB;j++)for(let k=0;k<NB;k++){const M=[[dg[0][i],x01[i][j],x02[i][k]],[x01[i][j],dg[1][j],x12[j][k]],[x02[i][k],x12[j][k],dg[2][k]]],b=[v[0][i],v[1][j],v[2][k]];const x=nn(M,b);if(!x)continue;
  let q=syy;for(let a=0;a<3;a++){q-=2*x[a]*b[a];for(let c=0;c<3;c++)q+=x[a]*M[a][c]*x[c];}if(q<best[0])best=[q,i,j,k,x];}
const wl={b:[bg(best[1]),bg(best[2]),bg(best[3])],a:best[4]},rmin=[0,1,2].map(k=>Math.min(...wall.map(r=>Math.min(...r.c[k]))));
console.log('walls',wl,'record',[rec.a,rec.b,rec.a_oh,rec.b_oh,rec.a_hh,rec.b_hh]);console.log('rmin',rmin,[rec.r_min_oo,rec.r_min_oh,rec.r_min_hh]);lap('walls');
// ---- 2 the exponent
const node=served.rows.filter(r=>!r.held_out).map(r=>({name:r.node,A:r.donor_centers,B:r.acceptor_centers,dE:r.de_exact,ct:r.e_ct_exact,sf:r.served_field,tab:r.ct_table})), N=node.length;
const contacts=(A,B)=>[[A[1],B[0],A[0],B[1],B[2]],[A[2],B[0],A[0],B[1],B[2]],[B[1],A[0],B[0],A[1],A[2]],[B[2],A[0],B[0],A[1],A[2]]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(dot(a,a));
const coords=([h,oa,od,h1,h2])=>{const d=sub(h,oa),r=len(d),u=d.map(x=>x/r),a=sub(od,h),b=sub(oa,h),cd=Math.max(-1,Math.min(1,dot(a,b)/(len(a)*len(b)))),v1=sub(h1,oa),v2=sub(h2,oa),ww=v1.map((x,i)=>x+v2[i]),bh=ww.map(x=>x/len(ww)),nw=cross(v1,v2),nh=nw.map(x=>x/len(nw)),p=dot(u,bh),un=dot(u,nh);return [r,cd,p,2*un*un+p*p-1];};
for(const g of node){g.c=contacts(g.A,g.B).map(coords);g.cl=cls(g.A,g.B);g.w=1/Math.max(Math.abs(g.dE),5e-3)**2;}
const NC=176,cg=i=>(25+i)*0.02;let e2=[Infinity];
for(let i=0;i<NC;i++){const x=node.map(g=>-g.c.reduce((s,c)=>s+Math.exp(-cg(i)*c[0])*(1-c[1])/2,0));let a=0,b=0;node.forEach((g,k)=>{a+=g.w*x[k]*g.ct;b+=g.w*x[k]*x[k];});const P=Math.max(0,a/b);let r=0;node.forEach((g,k)=>{const d=g.ct-P*x[k];r+=g.w*d*d;});if(r<e2[0])e2=[r,cg(i),P];}
const c0=e2[1];console.log('c0',c0,'P',e2[2],'record',rec.c0_per_bohr);lap('exponent');
// ---- 3 the table
for(const g of node){let k=0;for(let i=1;i<4;i++)if(g.c[i][0]<g.c[k][0])k=i;g.y=g.c[k];g.k=k;}
const lo=[0,1,2,3].map(j=>Math.min(...node.map(g=>g.y[j]))),rg=[0,1,2,3].map(j=>Math.max(...node.map(g=>g.y[j]))-lo[j]),sc=yv=>yv.map((q,j)=>(q-lo[j])/rg[j]);
const site=[];for(const g of node){const s=sc(g.y);const h=site.find(t=>Math.hypot(...s.map((q,j)=>q-t.s[j]))<1e-9);if(h)h.m.push(g.ct);else site.push({y:g.y,s,m:[g.ct]});}
let spread=0;for(const t of site){t.v=t.m.reduce((a,b)=>a+b,0)/t.m.length;spread=Math.max(spread,Math.max(...t.m)-Math.min(...t.m));}
const K=site.length,M=[],R=[];for(let i=0;i<K;i++){M.push([...site.map(t=>Math.hypot(...t.s.map((q,j)=>q-site[i].s[j]))**3),1,...site[i].s]);R.push(-site[i].v*Math.exp(c0*site[i].y[0]));}
for(let j=0;j<5;j++){M.push([...site.map(t=>j?t.s[j-1]:1),0,0,0,0,0]);R.push(0);}
const W5=solve(M,R);
console.log('sites',K,'spread',spread,'record',brec.resolution_floor_hartree);lap('table');
const Sv=yv=>{const s=sc(yv);let q=W5[K];for(let j=0;j<4;j++)q+=W5[K+1+j]*s[j];for(let i=0;i<K;i++){const t=site[i].s;const d=(s[0]-t[0])**2+(s[1]-t[1])**2+(s[2]-t[2])**2+(s[3]-t[3])**2;q+=W5[i]*d*Math.sqrt(d);}return q;},Et=yv=>-Sv(yv)*Math.exp(-c0*yv[0]);
let wt=0;for(const g of node)wt=Math.max(wt,Math.abs(Et(g.y)-g.tab));console.log('the table against ct_table at 64 pairs, worst',wt.toExponential(2),'; held out:',(()=>{const r=served.rows.find(r=>r.held_out),c=contacts(r.donor_centers,r.acceptor_centers).map(coords);let k=0;for(let i=1;i<4;i++)if(c[i][0]<c[k][0])k=i;return [Et(c[k]),r.ct_table,r.e_ct_exact];})());
// ---- 4 the contacts, the cap in closed form
const field=(A,B)=>{const q=[-2*Q,Q,Q];let s=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++){const f=[B[b][0]+40,B[b][1],B[b][2]];s+=q[a]*q[b]*(1/dist(A[a],B[b])-1/dist(A[a],f));}return s;};
let wf=0;for(const g of node){g.f=field(g.A,g.B);wf=Math.max(wf,Math.abs(g.f-g.sf));}console.log('field against served_field, worst',wf.toExponential(2));
for(const g of node){g.wall=g.cl.reduce((s,ds,k)=>s+ds.reduce((t,d)=>t+wl.a[k]*Math.exp(-wl.b[k]*d),0),0);g.rem=g.dE-g.f-g.wall-Et(g.y);}
// the deepest reading at each radius of the walk
const G=41;const deep=(r,cap)=>{const scan=(a0,a1,p0,p1,s0,s1)=>{let b=Infinity,arg=null;for(let i=0;i<G;i++){const cd=a0+(a1-a0)*i/(G-1);for(let j=0;j<G;j++){const p=p0+(p1-p0)*j/(G-1),room=Math.max(0,1-p*p);for(let k=0;k<G;k++){const s=s0+(s1-s0)*k/(G-1),q=2*Math.min(1,Math.max(0,s))*room+p*p-1,e=Et([r,cd,p,q]);if(e<b){b=e;arg=[cd,p,q];}}}}return [b,arg];};
  const [,a]=scan(-1,1,-1,1,0,1),d=2/(G-1),room=Math.max(1e-12,1-a[1]*a[1]),s0=Math.min(1,Math.max(0,(a[2]-a[1]*a[1]+1)/(2*room))),ds=1/(G-1);return scan(Math.max(-1,a[0]-d),Math.min(1,a[0]+d),Math.max(-1,a[1]-d),Math.min(1,a[1]+d),Math.max(0,s0-ds),Math.min(1,s0+ds))[0];};
const radii=r0=>{const o=[r0];let r=r0;while(r>0.5+1e-12){r=Math.max(r-0.05,0.5);o.push(r);}if(o[o.length-1]!==0.5)o.push(0.5);return o;};
const rh=radii(rmin[1]),rk=radii(rmin[2]),kT=0.0009278758;console.log('radii',rh.length,rk.length);
const uh=rh.map(r=>deep(r)+wl.a[1]*Math.exp(-wl.b[1]*r)-2*Q*Q/r);lap('deepest readings');const uk=rk.map(r=>wl.a[2]*Math.exp(-wl.b[2]*r)+Q*Q/r);
const cap=(rs,u,c)=>{const e0=Math.exp(-c*rs[0]);let m=Infinity;for(let i=1;i<rs.length;i++){const e=Math.exp(-c*rs[i]);m=Math.min(m,(u[i]-u[0]+kT)/(e-e0));}return Math.min(m,u[u.length-1]/Math.exp(-c*0.5));};
let c4=[Infinity],un=[Infinity];let syyc=0;for(const g of node)syyc+=g.w*g.rem*g.rem;
const ch=Array.from({length:NC},(_,i)=>node.map(g=>-g.cl[1].reduce((s,d)=>s+Math.exp(-cg(i)*d),0))),ck=Array.from({length:NC},(_,i)=>node.map(g=>-g.cl[2].reduce((s,d)=>s+Math.exp(-cg(i)*d),0)));
const caph=ch.map((_,i)=>cap(rh,uh,cg(i))),capk=ck.map((_,i)=>cap(rk,uk,cg(i)));
const dt=(a,b)=>{let s=0;for(let g=0;g<N;g++)s+=node[g].w*a[g]*b[g];return s;},rem=node.map(g=>g.rem),mh=ch.map(a=>dt(a,a)),mk=ck.map(a=>dt(a,a)),vh=ch.map(a=>dt(a,rem)),vk=ck.map(a=>dt(a,rem));
for(let i=0;i<NC;i++)for(let j=0;j<NC;j++){const m01=dt(ch[i],ck[j]),q=(x,z)=>syyc-2*(x*vh[i]+z*vk[j])+mh[i]*x*x+2*m01*x*z+mk[j]*z*z;
  // the least of a convex square over a box: inside, else on an edge
  const cl=(x,m)=>Math.min(m,Math.max(0,x));let bx=null;const det=mh[i]*mk[j]-m01*m01;const xi=(vh[i]*mk[j]-vk[j]*m01)/det,zi=(vk[j]*mh[i]-vh[i]*m01)/det;const cand=[];if(xi>=0&&xi<=caph[i]&&zi>=0&&zi<=capk[j])cand.push([xi,zi]);else{for(const x of [0,caph[i]])cand.push([x,cl((vk[j]-m01*x)/mk[j],capk[j])]);for(const z of [0,capk[j]])cand.push([cl((vh[i]-m01*z)/mh[i],caph[i]),z]);}
  for(const [x,z] of cand){const r=q(x,z);if(r<c4[0])c4=[r,cg(i),cg(j),x,z,caph[i],capk[j]];}}
console.log('contacts',c4,'record',[rec.c,rec.c_hh,rec.p,rec.p_hh]);lap('contacts');
// ---- 5 the blend's rate
let beta=0,bn='';for(const g of node){const rr=g.c.map(c=>c[0]).sort((a,b)=>a-b),dr=rr[1]-rr[0],sv=site.find(t=>Math.hypot(...sc(g.y).map((q,j)=>q-t.s[j]))<1e-9).v,f=spread/Math.abs(sv);if(dr<=1e-10||!(f<0.5))continue;const b=Math.log(1/f-1)/dr;if(b>beta){beta=b;bn=g.name;}}
console.log('beta',beta,bn,'record',brec.beta_per_bohr,brec.beta_binding_node);lap('beta');
// ---- how far the crossing reaches: the least and the greatest reading at a separation, over every angle
for(const r of [6,7,8,9,10,11,12,14]){let lo2=0,hi2=0;for(let i=0;i<G;i++)for(let j=0;j<G;j++)for(let k=0;k<G;k++){const p=-1+2*j/(G-1),e=Et([r,-1+2*i/(G-1),p,2*(k/(G-1))*(1-p*p)+p*p-1]);lo2=Math.min(lo2,e);hi2=Math.max(hi2,e);}
  console.log(`at ${r} bohr the crossing lies from ${lo2.toExponential(2)} to ${hi2.toExponential(2)} hartree`);}
