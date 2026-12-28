# the six air laws as plain tables for the page, with test energies and second virials (classical, and with the nuclei's first quantum part)
import sys,json,itertools,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import gas
from sitelaw import B0,LEN
K=['N2','O2','Ar']; X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}; out=dict(half={m:LEN[m]*B0/2 for m in ('N2','O2')},damping=2.2,pairs={},tests=[],virials={}); rng=np.random.default_rng(3)
kinds=('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'); T=(273.15,300.0,373.15); mix=[[0,0,0],[0,0,0]]
for kd in kinds:
    l=gas.Law(kd); out['pairs'][kd]=dict(s=l.s,exps={str(a):m.tolist() for a,m in l.E.items()},powers={str(int(p)):m.tolist() for p,m in l.R.items()},over=l.Q.tolist())
    for _ in range(12):
        ta,pa,tb,pb=np.arccos(rng.uniform(-1,1)),rng.uniform(0,6.28),np.arccos(rng.uniform(-1,1)),rng.uniform(0,6.28); r=rng.uniform(3.1,6.0); PA=np.einsum('nij,kj->nki',gas.rot(np.array([ta]),np.array([pa])),l.line(l.a)); PB=np.einsum('nij,kj->nki',gas.rot(np.array([tb]),np.array([pb])),l.line(l.b)); e=l.u(PA,PB,np.array([r]))[0,0]
        d=lambda P:(P[0,0]/np.linalg.norm(P[0,0])).tolist() if P.shape[1]>1 else [0,0,1]; out['tests'].append(dict(kind=kd,a=d(PA),b=d(PB),r=r,e=float(e)))
    b=[[gas.virial(l,t,q) for t in T] for q in (False,True)]; out['virials'][kd]=dict(kelvin=T,classical=b[0],with_quantum=b[1]); w=X[l.a]*X[l.b]*(1 if l.a==l.b else 2)
    for q in (0,1):
        for i in range(3): mix[q][i]+=w*b[q][i]
    print(kd,'classical',np.round(b[0],2),'with the nuclei',np.round(b[1],2),flush=True)
out['virials']['dry air']=dict(kelvin=T,classical=mix[0],with_quantum=mix[1],shares=X); print('dry air',np.round(mix,2)); json.dump(out,open(A+'page/air_laws.json','w'),indent=None)
