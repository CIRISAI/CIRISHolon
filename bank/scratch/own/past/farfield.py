# how strong the field's own third stands in the fresh second-order solves less the law, by the middle side, and what a strength of its own by shells does to the sums of whole slabs by the draws' chances
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; B0=0.529177210903; s={}
for f in glob.glob(D+'got/second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if r['why']==0: s[r['id']]=r['said'][0]
P=json.load(open(D+'second/second.json')); C=json.load(open(D+'second_cols.json')); Bd=json.load(open(D+'bend_second.json')); at={p['id']:(c['bend']+c['near'],b[0],b[1]) for p,c,b in zip(P,C,Bd)}
def reg(y,X,w=None):
    H=X.T@X; c=np.linalg.solve(H,X.T@y); r=y-X@c; h=np.linalg.inv(H); e=np.sqrt(np.diag(h@((X*r[:,None]).T@(X*r[:,None]))@h)); return c,e,r
E=[(2.4,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,7.1),(7.1,20)]
for n in ('ice','liq'):
    L=json.load(open(D+f'second_{n}.json')); d=[x for x in L if x.get('none') or (f"{x['i']}:m" in s and f"{x['i']}:p" in s)]; N=len(d); rows=[]
    for j,x in enumerate(d):
        if x.get('none'): continue
        for q,sg in (('m',-1),('p',1)):
            k=f"{x['i']}:{q}"; o=np.array(x['x'][0 if q=='m' else 1]).reshape(3,3,3)[:,0]*B0; t=np.sort([np.linalg.norm(o[a]-o[b]) for a,b in ((0,1),(0,2),(1,2))]); rows.append((t[0],t[1],t[2],s[k]-at[k][0],at[k][1],at[k][2],1/x['chance'],sg,j))
    R=np.array(rows); y,b,near,w,sg,j=R[:,3],R[:,4],R[:,5],R[:,6],R[:,7],R[:,8].astype(int)
    def sums(v): e=np.zeros((N,2)); np.add.at(e,(j,(sg>0).astype(int)),v*w); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; return m.mean(),m.std(ddof=1)/N**.5,g.mean(),g.std(ddof=1)/N**.5
    print(n,N,'draws: solved less the law %+.3f +- %.3f | %+.2f +- %.2f ; the field\'s own third whole %+.3f +- %.3f | %+.2f +- %.2f'%(sums(y)+sums(b)))
    z=np.zeros(len(y)); 
    for lo,hi in E:
        k=(R[:,1]>=lo)&(R[:,1]<hi)
        if k.sum()<20: continue
        c,e,r=reg(y[k],b[k][:,None]); u=np.where(k,y,0); g=sums(u); z[k]=y[k]-c[0]*b[k]; g2=sums(np.where(k,z,0)); print('  middle %.1f-%.1f %5d: on the field %+.4f +- %.4f, rms %.4f -> %.4f (field rms %.3f) ; sum %+.3f +- %.3f | %+.2f +- %.2f ; less the strength %+.3f +- %.3f | %+.2f +- %.2f'%((lo,hi,k.sum(),c[0],e[0],(y[k]**2).mean()**.5,(r**2).mean()**.5,(b[k]**2).mean()**.5)+g+g2))
    print('  all, less each shell\'s own strength %+.3f +- %.3f | %+.2f +- %.2f'%sums(z))
