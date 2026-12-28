# a finer site law for the straight molecules: atoms, a second pair of sites on the line, and the middle; the place of the second pair and the rates by a scan
import sys,json,time,itertools,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import sitelaw as SL; from sitelaw import *
def sites5(m,X,s):
    if m=='Ar': return X[:1],['A'],[[0.0]]
    if m in ('N2','O2'): c=X.mean(0); u=X[0]-X[1]; h=np.linalg.norm(u)/2; u/=2*h; return np.array([X[0],X[1],c+s*h*u,c-s*h*u,c]),['E','E','F','F','M'],[[-1.0,-1.0,0,0,2.0],[0,0,-1.0,-1.0,2.0]]
def geo(kind,P,s):
    a,b=kind.split(' '); D=[]
    for r in P:
        X=np.array([x for m,e,x in r['at'] if m==0])*B0; Y=np.array([x for m,e,x in r['at'] if m==1])*B0; sa,ka,qa=sites5(a,X,s); sb,kb,qb=sites5(b,Y,s); D.append(np.linalg.norm(sa[:,None]-sb[None],axis=-1))
    return np.array(D),ka,kb,np.array(qa),np.array(qb)
def cols5(kind,D,ka,kb,qa,qb,rates,pows=(6,8)):
    same=kind.split(' ')[0]==kind.split(' ')[1]; pk=[]
    for x in ka:
        for y in kb:
            k=tuple(sorted((x,y))) if same else (x,y)
            if k not in pk: pk.append(k)
    C=[]; names=[]
    for k in pk:
        m=np.array([[((x,y)==k) or (same and tuple(sorted((x,y)))==k) for y in kb] for x in ka])
        for al in rates: C.append((np.exp(-al*(D-3.0))*m).sum((1,2))); names.append([list(k),'e',al])
        for n in pows:
            if n==8 and 'F' in k: continue
            C.append((-damp(D,n)*(4.0/D)**n*m).sum((1,2))); names.append([list(k),'r',n])
    if qa.size>1 and qb.size>1:
        for i in range(len(qa)):
            for j in range(len(qb)):
                if same and j<i: continue
                w=np.outer(qa[i],qb[j]); w=(w+np.outer(qa[j],qb[i]))/2 if same else w; C.append((w/D).sum((1,2))*100); names.append([[i,j],'q',1])
    return np.stack(C,1),names
def fitted(C,e,lam,top=40.0,folds=8,wf=None):
    w=1/(0.003+0.01*np.abs(np.minimum(e,0))+0.03*np.maximum(e,0)); ok=e<top; C=C[ok]; y0=e[ok]; w=w[ok]; Cw=C*w[:,None]; s=np.sqrt((Cw**2).sum(0)); N=Cw/s; y=y0*w; n=len(y); I=np.eye(N.shape[1])
    R=lambda tr:np.linalg.solve(N[tr].T@N[tr]+lam*I,N[tr].T@y[tr])/s
    o=np.random.default_rng(0).permutation(n); out=np.zeros(n)
    for f in range(folds): te=o[f::folds]; tr=np.setdiff1d(o,te); out[te]=C[te]@R(tr)-y0[te]
    c=R(np.arange(n)); return c,C@c-y0,out,y0
if __name__=='__main__':
    for kd in sys.argv[1].split(','):
        e,t=energies(kd); best=None; t0=time.time()
        for s in ((0.4,0.55,0.7,1.35,1.6) if kd!='Ar Ar' else (0.5,)):
            G=geo(kd,t['P'],s)
            for rates in ((1.8,2.6,3.6),(2.0,3.0,4.0),(1.6,2.2,3.0),(2.4,3.4),(2.0,2.8,3.6,4.6)):
                C,nm=cols5(kd,*G,rates)
                for lam in (1e-8,1e-6,1e-5,1e-4,1e-3):
                    c,l,f,y=fitted(C,e,lam); lo=y<2; q=np.sqrt((f[lo]**2).mean()); 
                    if best is None or q<best[0]: best=(q,s,rates,lam,c,l,f,y,nm)
        q,s,rates,lam,c,l,f,y,nm=best; lo=y<2; hi=~lo; print('%-7s %d places %d numbers: second sites at %.2f of the half length, rates %s, lam %.0e | under 2 kJ/mol left %.4f folds %.4f | above left %.3f folds %.3f | %.0f s'%(kd,len(e),len(c),s,rates,lam,np.sqrt((l[lo]**2).mean()),q,np.sqrt((l[hi]**2).mean()) if hi.any() else 0,np.sqrt((f[hi]**2).mean()) if hi.any() else 0,time.time()-t0),flush=True)
        json.dump(dict(kind=kd,s=s,names=nm,c=c.tolist()),open(A+'law5_'+kd.replace(' ','_')+'.json','w'))
