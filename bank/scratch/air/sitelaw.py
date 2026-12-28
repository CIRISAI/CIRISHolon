# a site law for each pair of air's molecules, by least squares on the solved pairs; then what it gives as a gas
# usage: sitelaw.py [fit KINDS] ; importable: law(kind) -> function of the sites
import sys,json,numpy as np
from math import factorial
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); from gather import *
B0=0.529177210903; LEN=json.load(open(A+'lengths.json')); COUL=1389.35458
def sites(m,X):   # the molecule's own atoms in angstrom -> its sites, kinds and charge pattern
    if m=='Ar': return X[:1],['A'],[0.0]
    if m in ('N2','O2'): c=X.mean(0); return np.array([X[0],X[1],c]),['E','E','M'],[-1.0,-1.0,2.0]
    o,h1,h2=X; b=(h1+h2)/2-o; b/=np.linalg.norm(b); n=np.cross(h1-o,h2-o); n/=np.linalg.norm(n); return np.array([o,h1,h2,o+0.264*b]),['O','H','H','Q'],[0.0,1.0,1.0,-2.0]
RATES=(1.6,2.4,3.4)   # 1/angstrom
def damp(r,n,b=2.2): x=b*r; return 1-np.exp(-x)*sum(x**k/factorial(k) for k in range(n+1))
def dists(kind,P):   # n, na, nb distances and the kinds
    a,b=kind.split(' '); D=[]
    for r in P:
        X=np.array([x for m,e,x in r['at'] if m==0])*B0; Y=np.array([x for m,e,x in r['at'] if m==1])*B0
        sa,ka,qa=sites(a,X); sb,kb,qb=sites(b,Y); D.append(np.linalg.norm(sa[:,None]-sb[None],axis=-1))
    return np.array(D),ka,kb,np.array(qa),np.array(qb)
def cols(kind,D,ka,kb,qa,qb):   # the linear functions of a kind: one column a coefficient
    pk=[]; 
    for x in ka:
        for y in kb:
            k=(x,y) if (kind.split(' ')[0]!=kind.split(' ')[1]) else tuple(sorted((x,y)))
            if k not in pk and 'Q' not in k: pk.append(k)
    C=[]; names=[]
    for k in pk:
        m=np.array([[((x,y)==k) or (kind.split(' ')[0]==kind.split(' ')[1] and tuple(sorted((x,y)))==k) for y in kb] for x in ka])
        for al in RATES: C.append((np.exp(-al*(D-3.0))*m).sum((1,2))); names.append((k,'e%.1f'%al))
        for n in (6,8): C.append((-damp(D,n)*(4.0/D)**n*m).sum((1,2))); names.append((k,'r%d'%n))
    if np.abs(qa).sum()*np.abs(qb).sum()>0: C.append((np.outer(qa,qb)/D).sum((1,2))*100); names.append(('charge','1/r'))
    return np.stack(C,1),names
def fit(kind,e,P,lam=1e-6,top=40.0):
    G=dists(kind,P); C,names=cols(kind,*G); w=1/(0.004+0.012*np.abs(np.minimum(e,0))+0.03*np.maximum(e,0)); ok=e<top; Cw=C[ok]*w[ok,None]; s=np.sqrt((Cw**2).sum(0)); N=Cw/s; y=e[ok]*w[ok]
    R=lambda tr:np.linalg.solve(N[tr].T@N[tr]+lam*len(tr)*np.eye(N.shape[1]),N[tr].T@y[tr])/s
    n=len(y); rng=np.random.default_rng(0); o=rng.permutation(n); out=np.zeros(n)
    for f in range(8): te=o[f::8]; tr=np.setdiff1d(o,te); out[te]=C[ok][te]@R(tr)-e[ok][te]
    c=R(np.arange(n)); return c,names,dict(ok=ok,left=C[ok]@c-e[ok],fold=out,e=e[ok])
STEP={'N2 N2':1.10,'N2 O2':1.30,'O2 O2':1.62,'N2 Ar':None,'O2 Ar':1.80,'Ar Ar':2.3,'H2O N2':1.04,'H2O O2':0.80,'H2O Ar':None}
def energies(kind):   # the whole: the field, second order to the end of its row, the step as the mean of its two sides
    t=table(kind); r=STEP[kind]; r=1.6 if r is None else r; st=np.where(np.isnan(t['plain']),t['mid']*(1+r)/2,(t['mid']+np.nan_to_num(t['plain']))/2); return t['hf']+t['mp']+st,t
if __name__=='__main__':
    kinds=sys.argv[2].split(',') if len(sys.argv)>2 else KINDS
    for kd in kinds:
        e,t=energies(kd); best=None
        for lam in (1e-9,1e-7,1e-6,1e-5,1e-4):
            c,nm,z=fit(kd,e,t['P'],lam); lo=z['e']<2.0; f=np.sqrt((z['fold'][lo]**2).mean()); 
            if best is None or f<best[0]: best=(f,lam,c,nm,z)
        f,lam,c,nm,z=best; lo=z['e']<2.0; hi=~lo; print('%-7s %3d places, %2d numbers, lam %.0e: under 2 kJ/mol (%d) left %.4f, folds %.4f; above (%d) left %.3f folds %.3f'%(kd,len(e),len(c),lam,lo.sum(),np.sqrt((z['left'][lo]**2).mean()),f,hi.sum(),np.sqrt((z['left'][hi]**2).mean()) if hi.any() else 0,np.sqrt((z['fold'][hi]**2).mean()) if hi.any() else 0),flush=True)
        json.dump(dict(kind=kd,names=[[list(n[0]) if isinstance(n[0],tuple) else n[0],n[1]] for n in nm],c=c.tolist()),open(A+'law_'+kd.replace(' ','_')+'.json','w'))
