# the chains' misses by their two bonds' lengths, in the law's own rows and in the fresh draws
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; src=open(D+'classes.py').read(); exec(src[src.index('def kind'):src.index("for n in ('ice'")])
R=json.load(open(D+'maprows2.json')); X=json.load(open(D+'maprows.json')); miss=np.load(D+'mapmiss.npy'); t=np.array([r[0] for r in R]); fl=np.array([r[1] for r in R]); P=np.array([x['x'] for x in X]).reshape(-1,3,3,3); K=np.array([kind(p) for p in P]); np.save(D+'mapkind.npy',K)
def mid(p):
    O=p[:,0]; d=np.array([np.linalg.norm(O[a]-O[b]) for a,b in ((0,1),(0,2),(1,2))])*0.529177; return np.sort(d)
S=np.array([mid(p) for p in P])
for c in ('two: chain','two: middle gives both','two: middle takes both','one'):
    k=(K==c); m=(S[:,0]+S[:,1])/2; print(c,k.sum(),'rows')
    E=(2.4,2.55,2.65,2.75,2.85,2.95,3.05,3.2,3.4) if c!='one' else (2.6,3.0,3.3,3.6,3.9,4.2,4.6,5.2)
    for a,b in zip(E[:-1],E[1:]):
        q=k&(m>=a)&(m<b)
        if q.sum()>5: print('   mean of the two shorter sides %.2f-%.2f  %5d rows  miss %+.4f +- %.4f  rms %.4f  of %+.3f'%(a,b,q.sum(),miss[q].mean(),miss[q].std()/q.sum()**.5,(miss[q]**2).mean()**.5,t[q].mean()))
