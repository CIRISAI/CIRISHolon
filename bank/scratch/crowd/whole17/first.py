# the first crowd beside the forms: the law's strength and the crowd's own, one seat and three atoms, whole sets that hold the middle water
import json,sys,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; g={}; sys.argv=['x']; exec(open(D+'third/slab3.py').read().split("\ndef go()")[0].replace("ARG=sys.argv[1:]; sys.argv=['x']; ",""),g); CROWD=dict(mu=0.7952,al=(9.167,7.673,8.32)); PAR=np.load(D+'third/sites.npy'); L={r['i']:r for r in json.load(open(D+'whole17/list17.json'))}
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)+e2.shape[1:]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0),e3.sum(0)
for i,sol in ((0,{-0.03:(0.72976,-11.50763),0.03:(0.59518,-9.53018)}),):
    P0=np.array(L[i]['P']).reshape(-1,3,3)
    for ln in (-0.03,0.03):
        O=P0[:,:1]; P=O*np.exp(ln/3)+(P0-O); a,ta=past(P,lambda q:g['answer'](q,g['LAW'])); b,tb=past(P,lambda q:g['answer'](q,CROWD)); c,tc=past(P,lambda q:g['three'](q,CROWD,PAR)[:,None]); d,td=past(P,lambda q:g['three'](q,g['LAW'],PAR)[:,None]); print(i,L[i]['name'],ln,'solved %+.3f; at its strength: one seat two rounds %+.3f, the end %+.3f, three atoms %+.3f; at the law\'s: two rounds %+.3f, the end %+.3f, three atoms %+.3f | triples solved %+.2f, field alone: one seat end %+.2f, three atoms %+.2f'%(sol[ln][0],b[2],b[5],c[0],a[2],a[5],d[0],sol[ln][1],tb[5],tc[0]))
