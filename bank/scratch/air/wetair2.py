# a water beside one of air's molecules: a finer law of sites, by least squares on the solved pairs
# water: O, H, H, two lone sites L behind and beside the oxygen, the charges at the bent seat Q; the other: its atoms, a second pair on the line, its middle
# two kinds more: B on each bond's line, Z on the bisector
# usage: wetair2.py KIND
import sys,json,time,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); kd=sys.argv[1]; sys.argv=['x']; from sitelaw import *
def wet(X,a,c,fb,zb,seat=0.264):
    o,h1,h2=X; b=(h1+h2)/2-o; b/=np.linalg.norm(b); n=np.cross(h1-o,h2-o); n/=np.linalg.norm(n); return np.array([o,h1,h2,o-a*b+c*n,o-a*b-c*n,o+fb*(h1-o),o+fb*(h2-o),o+zb*b]),np.array([h1,h2,o+seat*b])
def other(m,X,s):
    if m=='Ar': return X[:1],['A'],None
    c=X.mean(0); h=(X[0]-X[1])/2; return np.array([X[0],X[1],c+s*h,c-s*h,c]),['E','E','F','F','M'],h/np.linalg.norm(h)
e,t=energies(kd); P=t['P']; m=kd.split(' ')[1]; W=['O','H','H','L','L','B','B','Z']; q=np.array([1.0,1.0,-2.0])
def build(a,c,s,rates,fb,zb,kinds):
    C=[]; names=None
    for r in P:
        X=np.array([x for k,z,x in r['at'] if k==0])*B0; Y=np.array([x for k,z,x in r['at'] if k==1])*B0; w,ch=wet(X,a,c,fb,zb); y,K,u=other(m,Y,s); D=np.linalg.norm(w[:,None]-y[None],axis=-1); row=[]; nm=[]
        for kw in kinds:
            for ky in dict.fromkeys(K):
                M=np.array([[(x==kw)&(z==ky) for z in K] for x in W])
                for al in rates: row.append((np.exp(-al*(D-3.0))*M).sum()); nm.append((kw,ky,'e',al))
                if kw in 'OH' and ky!='F': row.append((-damp(D,6)*(4.0/D)**6*M).sum()); nm.append((kw,ky,'r',6))
                if kw=='O' and ky!='F': row.append((-damp(D,8)*(4.0/D)**8*M).sum()); nm.append((kw,ky,'r',8))
        mid=y[-1]; d=mid-ch; R=np.linalg.norm(d,axis=1); f=1-np.exp(-(R/1.6)**3); E=(q[:,None]*d*(f/R**3)[:,None]).sum(0)*10; row.append(-(E@E)); nm.append(('field','','i',0))
        if u is not None:
            row.append(-(E@u)**2); nm.append(('field','','i',1)); V=lambda z:(q/np.linalg.norm(z-ch,axis=1)).sum()
            row.append(100*(-V(y[0])-V(y[1])+2*V(mid))); nm.append(('charge','E','q',0)); row.append(100*(-V(y[2])-V(y[3])+2*V(mid))); nm.append(('charge','F','q',1))
        C.append(row); names=nm
    return np.array(C),names
def fitted(C,lam,top=40.0,folds=8):
    ok=e<top; X=C[ok]; y0=e[ok]; w=1/(0.004+0.01*np.abs(np.minimum(y0,0))+0.03*np.maximum(y0,0)); N=X*w[:,None]; z=np.sqrt((N**2).sum(0))+1e-30; N=N/z; I=np.eye(N.shape[1]); S=lambda k:np.linalg.solve(N[k].T@N[k]+lam*I,N[k].T@(y0*w)[k])/z
    o=np.random.default_rng(0).permutation(len(y0)); out=np.zeros(len(y0))
    for f in range(folds): te=o[f::folds]; tr=np.setdiff1d(o,te); out[te]=X[te]@S(tr)-y0[te]
    c=S(np.arange(len(y0))); return c,X@c-y0,out,y0,w
best=None; t0=time.time(); lo_=min(e)
for kinds in ('OHL','OHLB','OHLZ','OHLBZ'):
    here=None
    for a,c in ((0.15,0.35),(0.2,0.5),(0.0,0.6),(0.3,0.7)):
        for s in ((1.35,1.6) if m!='Ar' else (0.5,)):
            for rates in ((1.6,2.4,3.4),(2.0,3.0,4.2)):
                for fb in ((0.5,1.35) if 'B' in kinds else (0.5,)):
                    for zb in ((-0.5,0.8) if 'Z' in kinds else (0.5,)):
                        C,nm=build(a,c,s,rates,fb,zb,kinds)
                        for lam in (1e-7,1e-6,1e-5,1e-4,1e-3):
                            k,l,f,y,w=fitted(C,lam); g=np.sqrt(((f*w)**2).mean())
                            if here is None or g<here[0]: here=(g,(a,c,fb,zb,kinds),0,s,rates,lam,k,l,f,y,nm)
    lo=here[9]<2; print('   %-6s %d numbers: held out under 2 kJ/mol %.4f, left %.4f, sites %s, second %.2f, rates %s, lam %.0e, weighed %.2f'%(kinds,len(here[6]),np.sqrt((here[8][lo]**2).mean()),np.sqrt((here[7][lo]**2).mean()),here[1][:4],here[3],here[4],here[5],here[0]),flush=True)
    if best is None or here[0]<best[0]: best=here
g,a,c,s,rates,lam,k,l,f,y,nm=best; lo=y<2; mid=(y>=2)&(y<10)
print('%s: %d places, least %.3f kJ/mol, %d numbers; sites %s%s; second sites %.2f; rates %s; lam %.0e | under 2 kJ/mol (%d): left %.4f, held out %.4f | 2 to 10 (%d): held out %.3f | %.0f s'%(kd,len(e),lo_,len(k),a,'',s,rates,lam,lo.sum(),np.sqrt((l[lo]**2).mean()),np.sqrt((f[lo]**2).mean()),mid.sum(),np.sqrt((f[mid]**2).mean()),time.time()-t0))
b=[-9,-3,-2,-1,-0.5,-0.2,0,2]; print('   held out by depth: '+' ; '.join('%.1f to %.1f: %d, %+.4f rms %.4f'%(x,z,q_.sum(),f[q_].mean(),np.sqrt((f[q_]**2).mean())) for x,z in zip(b,b[1:]) for q_ in [(y>=x)&(y<z)] if q_.any()))
json.dump(dict(kind=kd,sites=a,s=s,rates=list(rates),names=nm,k=k.tolist()),open(A+'wet2_'+kd.replace(' ','_')+'.json','w'))
