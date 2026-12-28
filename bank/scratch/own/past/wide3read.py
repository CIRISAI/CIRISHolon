# the wider check beside the kernel's own solves: aDZ by pyscf against the kernel, then the wider space's step of the part past second order against the far third and the field's own third
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; k={r['id']:np.array(r['said']) for r in map(json.loads,open(D+'whole/solves.jsonl'))}; L={p['id']:i for i,p in enumerate(json.load(open(D+'list.json')))}; B3=json.load(open(D+'bend_list.json')); B0=0.529177210903
X={p['id']:np.array(p['x']).reshape(3,3,3) for p in json.load(open(D+'list.json'))}
def rd(t): return {r['id']:(np.array(r['said']),r['seconds']) for f in glob.glob(D+f'got3/wide3_{t}_*.jsonl') for r in map(json.loads,open(f))}
dz,tz=rd('dz'),rd('tz'); e=np.array([dz[i][0]-k[i] for i in dz]); print(len(dz),'in the small space: pyscf less the kernel, largest of the four',np.abs(e).max(0).round(5) if len(e) else '','; seconds',np.mean([v[1] for v in dz.values()]).round(0) if dz else '')
rows=[]
for i in tz:
    o=X[i][:,0]*B0; s=sorted(np.linalg.norm(o[a]-o[b]) for a,b in ((0,1),(0,2),(1,2))); a=k[i]; b=tz[i][0]; bend,near,far=B3[L[i]]; d=(b[3]-b[1])-(a[3]-a[1]); rows.append((i,s[1],a[3]-a[1],d,far,bend,b[1]-a[1],b[0]-a[0])); print('%-7s sides %.2f %.2f %.2f past second order %+.4f, wider less small %+.4f | far %+.4f field %+.3f | second order wider less small %+.4f (field %+.4f) %.0f s'%(i,*s,a[3]-a[1],d,far,bend,b[1]-a[1],b[0]-a[0],tz[i][1]))
if len(rows)>3:
    r=np.array([q[1:] for q in rows]); 
    def reg(y,X,w): Xw=X*w[:,None]; c,_,_,_=np.linalg.lstsq(Xw,y*w,rcond=None); q=(y-X@c)*w; H=np.linalg.inv(Xw.T@Xw); return c,np.sqrt(np.diag(H)*(q@q)/max(1,len(y)-X.shape[1])),q
    for nm,lo in (('all',0),('middle side past 3.2',3.2),('past 3.6',3.6)):
        m=r[:,0]>lo
        if m.sum()<3: continue
        w=1/np.interp(r[m,0],[2.6,3.2,4.0,5.0,5.6],[0.02,0.01,0.004,0.0015,0.001]); y=r[m,2]; F=r[m,3]; b=r[m,4]; c,e,_=reg(y,F[:,None],w); c2,e2,_=reg(y,np.stack([F,b],1),w); c3,e3,_=reg(r[m,1],np.stack([F,b],1),w); print('%-22s %2d places: step on C9 alone %+.4f +- %.4f; on C9 and field %+.4f +- %.4f, %+.5f +- %.5f; the small space\'s own on both %+.3f +- %.3f, %+.4f +- %.4f'%(nm,m.sum(),c[0],e[0],c2[0],e2[0],c2[1],e2[1],c3[0],e3[0],c3[1],e3[1]))
