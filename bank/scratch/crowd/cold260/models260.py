# the forms on every crowd of the list, solved or not: whole sets past triples that hold the middle water, kJ/mol at both volumes -> models_K.npz : python models.py K N
import json,sys,itertools,numpy as np,time
ARGS=sys.argv[1:]; D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; g={}; sys.argv=['x']; exec(open(D+'third/slab3.py').read().split("\ndef go()")[0].replace("ARG=sys.argv[1:]; sys.argv=['x']; ",""),g); CROWD=dict(mu=0.7952,al=(9.167,7.673,8.32)); PAR=np.load(D+'third/sites.npy'); K,N=map(int,ARGS); L=json.load(open(D+'cold260/cold17.json'))[K::N]
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)+e2.shape[1:]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0)
t0=time.time(); I=[];out=[]
for r in L:
    P0=np.array(r['P']).reshape(-1,3,3); O=P0[:,:1]; rows=[]
    for ln in (-0.03,0.03):
        P=O*np.exp(ln/3)+(P0-O); a=past(P,lambda q:g['answer'](q,g['LAW'])); b=past(P,lambda q:g['answer'](q,CROWD)); c=past(P,lambda q:g['three'](q,CROWD,PAR)[:,None]); d=past(P,lambda q:g['three'](q,g['LAW'],PAR)[:,None]); rows.append([b[2],b[5],c[0],a[2],a[5],d[0]])
    I.append(r['i']); out.append(rows)
np.savez(D+f'cold260/models260_{K}.npz',i=np.array(I),v=np.array(out)); print(K,len(I),round(time.time()-t0),'s')
