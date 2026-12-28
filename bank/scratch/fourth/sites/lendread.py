import json,numpy as np,fld
R=[json.loads(l) for l in open(fld.HERE+'lend.jsonl')]; print(len(R))
def grp(r): return (fld.FO['P'] if r['m']==4 else fld.CR['P%d'%r['m']])[r['i']].mean(0)
for m in (4,5):
    for t in sorted({(r['name'],r['w']>0) for r in R if r['m']==m}):
        s=[r for r in R if r['m']==m and (r['name'],r['w']>0)==t]; print(m,t,len(s),'dipole %.4f +- %.4f'%(np.mean([r['mu'][2] for r in s]),np.std([r['mu'][2] for r in s])),'bending',np.round(np.mean([r['al'] for r in s],0),3),'+-',np.round(np.std([r['al'] for r in s],0),3))
# an additive account: every neighbour lends by its distances to this water's atoms and seen from the axes
Y=np.array([[r['mu'][2]]+r['al'] for r in R]); base=np.array([0.8170347,8.33288,6.77459,7.28654]); X=[]
def feats(P,w):
    ax=fld.forms.axes(P[None])[0]; f=[]
    O=P[w,0]
    for j in range(len(P)):
        if j==w: continue
        v=(P[j]-O)@ax[w].T if False else (P[j]-O)@ax[w]            # columns are the axes x y z
        r=np.linalg.norm(v,axis=1); f.append([sum(np.exp(-r[a]/b)*(1.0 if c is None else (v[a,c]/r[a])**2) for a in at) for at in ((0,),(1,2)) for b in (2.0,) for c in (None,0,2)]+[np.exp(-r[0]/2)*v[0,2]/r[0],sum(np.exp(-r[a]/2)*v[a,2]/r[a] for a in (1,2))])
    return np.sum(f,0)
X=np.array([feats(grp(r),r['w']) for r in R]); 
for k,nm in enumerate(('dipole','x','y','z')):
    y=Y[:,k]-base[k]; c,*_=np.linalg.lstsq(X,y,rcond=None); print(nm,'mean lent %.4f, scatter %.4f, left by the additive account %.4f'%(y.mean(),y.std(),(y-X@c).std()))
