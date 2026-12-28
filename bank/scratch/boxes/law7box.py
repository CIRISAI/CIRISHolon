# law 7 in numpy, on a free cluster or in a box that repeats three ways: energies in hartree, places in bohr
import json,numpy as np
from math import factorial
from scipy.special import erfc
KJ=2625.499639479163; B0=0.529177210903; KIN=[28,20,15,5]
class Law:
    def __init__(s,f):
        d=json.load(open(f)); s.__dict__.update(d['head']); s.C=[np.array(c).reshape(n,n) for c,n in zip(d['C'],KIN)]; s.D=[np.array(c).reshape(n,n) for c,n in zip(d['D'],KIN)]
        s.contacts,s.turnings,s.sources,s.pull=[np.array(d[k]) for k in ('contacts','turnings','sources','pull')]; s.rs,s.c6,s.c9,s.damp,s.wall=d['rs'],d['c6'],d['c9'],d['damp'],d['wall']; s.bend=np.array(d['head']['bend']); s.Q=np.array([-2*s.q,s.q,s.q]); s.w=s.seat/(2*s.arm*s.cos)
SH=[(i,b,d) for d in range(3) for b in range(6-2*d) for i in range(6-2*d-b)]
def fade(r,a,b): t=np.clip((r-a)/(b-a),0,1); return 1-t**3*(10-t*(15-6*t))
dot=lambda a,b:(a*b).sum(-1)
def small(r2,rs):   # b1, b2, potential of a unit charge with the small cloud
    r=np.sqrt(r2); u=r2/rs**2; i=r<rs
    return np.where(i,(4.375-u*(5.25-1.875*u))/rs**3,1/(r2*r)),np.where(i,(10.5-7.5*u)/rs**5,3/(r2*r2*r)),np.where(i,(2.1875-u*(2.1875-u*(1.3125-0.3125*u)))/rs,1/r)
def rigid(P,law):   # each water laid stiff: its oxygen, bisector and plane kept
    a,b=law.arm*law.sin,law.arm*law.cos; e=P[:,1:]-P[:,:1]; e=e/np.linalg.norm(e,axis=-1,keepdims=True); z=e[:,0]+e[:,1]; z/=np.linalg.norm(z,axis=-1,keepdims=True); x=e[:,0]-e[:,1]; x-=z*dot(x,z)[:,None]; x/=np.linalg.norm(x,axis=-1,keepdims=True)
    return np.stack([P[:,0],P[:,0]+a*x+b*z,P[:,0]-a*x+b*z],1)
def axes(P,law): x=(P[:,1]-P[:,2])/(2*law.arm*law.sin); z=(P[:,1]+P[:,2]-2*P[:,0])/(2*law.arm*law.cos); return np.stack([x,np.cross(z,x),z],1)
def srcfield(ax,d):   # minus the slope of the four sources' potential
    x,y,z=ax[:,0],ax[:,1],ax[:,2]; r2=dot(d,d); r=np.sqrt(r2); r5=r2*r2*r; r7=r5*r2; r9=r7*r2; a,b,e=dot(d,z),dot(d,x),dot(d,y); q=b*b-e*e; t=3*a*a-r2; u=5*a**3-3*a*r2; m=lambda s,v:s[:,None]*v
    return np.stack([m(-600*a/r5,z)+m(200/r5+500*t/r7,d),m(-200*b/r5,x)+m(200*e/r5,y)+m(500*q/r7,d),m(-300*(15*a*a-3*r2)/r7,z)+m(1800*a/r7+2100*u/r9,d),m(-300*q/r7,z)+m(-600*a*b/r7,x)+m(600*a*e/r7,y)+m(2100*a*q/r9,d)],1)
def srcpot(ax,d): x,y,z=ax[:,0],ax[:,1],ax[:,2]; r2=dot(d,d); r=np.sqrt(r2); r5=r2*r2*r; r7=r5*r2; a,b,e=dot(d,z),dot(d,x),dot(d,y); q=b*b-e*e; return np.stack([100*(3*a*a-r2)/r5,100*q/r5,300*(5*a**3-3*a*r2)/r7,300*a*q/r7],1)
def gathered(law,P,A,S,i,j,to):   # what waters i gather of waters j carried by `to`: a list of the four kinds, one row a pair
    n=len(i); v=[np.zeros((n,k)) for k in KIN]; x,y,z=A[i,0],A[i,1],A[i,2]
    def line(fr,h): d=h-fr; L=np.sqrt(dot(d,d)); on=np.where(L<8,fade(L,6,8),0.0); return d/L[:,None],on*np.exp(3.6-L),on*np.exp(1.5*(3.6-L))
    for h in (0,1):
        sh=-1.0 if h else 1.0; e,s,t=line(P[j,0]+to,P[i,1+h]); arm=(P[i,1+h]-P[i,0])/law.arm; c,p,o=-dot(e,arm),dot(e,A[j,2]),-dot(e,y)
        for w,a0,a1 in ((s,0,0),(t,13,8)):
            for k,q in enumerate((w,w*c,w*p)): v[0][:,a0+k]+=q; v[1][:,a1+k]+=sh*q
        v[2][:,1]+=s*o; v[2][:,7]+=t*o; v[3][:,1]+=sh*s*o
        e,s,t=line(P[i,0],P[j,1+h]+to); arm=(P[j,1+h]-P[j,0])/law.arm; c=-dot(e,arm); nx,ny,p=dot(e,x),dot(e,y),dot(e,z)
        for k,q in enumerate((s,s*c,s*p,s*p*p,s*nx*nx,s*c*p)): v[0][:,3+k]+=q
        for k,q in enumerate((t,t*c,t*p)): v[0][:,16+k]+=q
        for k,q in enumerate((s*nx,s*nx*p,s*nx*c)): v[1][:,3+k]+=q
        v[1][:,11]+=t*nx; v[2][:,0]+=s*ny; v[2][:,2]+=s*ny*p; v[2][:,3]+=s*ny*c; v[2][:,6]+=t*ny; v[3][:,0]+=s*nx*ny
    d=P[j,0]+to-P[i,0]; R=np.sqrt(dot(d,d)); on=np.where(R<10,fade(R,8,10),0.0); w=np.exp(5-R)*on; ux,uy,uz=dot(d,x)/R,dot(d,y)/R,dot(d,z)/R
    for k,q in enumerate((np.exp(1.4*(5-R))*on,w*uz,w*uz*uz,w*ux*ux)): v[0][:,9+k]+=q
    v[1][:,6]+=w*ux; v[1][:,7]+=w*ux*uz; v[2][:,4]+=w*uy; v[2][:,5]+=w*uy*uz; v[3][:,2]+=w*ux*uy
    on=fade(R,12,14)
    for m in range(3):
        r=S[i,0]-(S[j,m]+to); b1,b2,_=small(dot(r,r),law.rs); px,py,pz=dot(r,x),dot(r,y),dot(r,z); w=on*law.Q[m]
        v[0][:,22]+=w*(b2*pz*pz-b1); v[0][:,23]+=w*(b2*px*px-b1); v[1][:,15]+=w*b2*px*pz; v[2][:,10]+=w*b2*py*pz; v[3][:,4]+=w*b2*px*py
    F=srcfield(A[j],S[i,0]-(S[j,0]+to))
    for m in range(4): v[0][:,24+m]+=on*dot(F[:,m],z); v[1][:,16+m]+=on*dot(F[:,m],x); v[2][:,11+m]+=on*dot(F[:,m],y)
    return v,on
def felt(A,F,v,w=1.0):   # the field's nine numbers; A (n,3,3), F (n,3 sites,3)
    e=np.einsum('nsc,nac->nsa',F,A); two=lambda c:e[:,1,c]+e[:,2,c]-2*e[:,0,c]
    v[0][:,19]+=w*e[:,0,2]; v[0][:,20]+=w*two(2); v[0][:,21]+=w*(e[:,1,0]-e[:,2,0]); v[1][:,12]+=w*e[:,0,0]; v[1][:,13]+=w*two(0); v[1][:,14]+=w*(e[:,1,2]-e[:,2,2]); v[2][:,8]+=w*e[:,0,1]; v[2][:,9]+=w*two(1); v[3][:,3]+=w*(e[:,1,1]-e[:,2,1])
def turns(a,b,g,p,q): return [np.ones_like(a),a+b,a*a+b*b,a*b,g,g*g,g*(a+b),p+q,p*a+q*b,p*b+q*a,p*q,a**3+b**3,a*b*(a+b),g*a*b,g*(a*a+b*b),g*g*(a+b),a**4+b**4,a*a*b*b,g*(p+q)]
def pairfunc(law,P,A,S,i,j,to):   # the pair's own function on its numbers, one value a pair
    e=np.zeros(len(i)); c=law.contacts.reshape(6,34)
    for g,t,tg,tt in ((i,j,0*to,to),(j,i,to,0*to)):
        for h in (0,1):
            d=P[g,1+h]+tg-(P[t,0]+tt); L=np.sqrt(dot(d,d)); on=np.where(L<12,fade(L,10,12),0.0); cd,p,un=dot(d,(P[g,1+h]-P[g,0])/law.arm)/L,dot(d,A[t,2])/L,dot(d,A[t,1])/L; x=np.exp(-0.6*L); f=2*un*un+p*p-1
            for s,(I,B,N) in enumerate(SH): e+=on*cd**I*p**B*f**N*sum(c[k,s]*x**(k+1) for k in range(6))
    d=P[j,0]+to-P[i,0]; R=np.sqrt(dot(d,d)); u=d/R[:,None]; on=np.where(R<14,fade(R,12,14),0.0); x=np.exp(-0.6*R); T=turns(dot(u,A[i,2]),-dot(u,A[j,2]),dot(A[i,2],A[j,2]),dot(u,A[i,1])**2,dot(u,A[j,1])**2); c=law.turnings.reshape(4,19)
    for k in range(4): e+=on*x**(k+1)*sum(c[k,s]*T[s] for s in range(19))
    for k,n in enumerate((6,8,10)): e+=law.pull[k]*on*(1-np.exp(-R)*sum(R**m/factorial(m) for m in range(n+1)))*(9/R)**n
    dm=on/(1+(4/R)**8)
    for a,b,ta,tb in ((i,j,0*to,to),(j,i,to,0*to)):
        for s in range(3): e+=dm*law.Q[s]*(srcpot(A[b],S[a,s]+ta-(S[b,0]+tb))@law.sources)
    return e
def walls(law,P,i,j,to):
    e=np.zeros(len(i))
    for a in range(3):
        for b in range(3): s,k=law.wall[(a>0)+(b>0)]; d=P[i,a]-P[j,b]-to; e+=s*np.exp(-k*np.sqrt(dot(d,d)))
    return e
def energy(law,P,box=None,rc=None,kr=4.4,parts=False,slab=False):
    n=len(P); A=axes(P,law); S=P.copy(); S[:,0]=(1-2*law.w)*P[:,0]+law.w*(P[:,1]+P[:,2]); O=P[:,0]; I,J=np.triu_indices(n,1); d=O[J]-O[I]; to=np.zeros_like(d) if box is None else -box*np.round(d/box); R2=dot(d+to,d+to); E={}
    if box is None:
        rc=1e9; E['six']=-(law.c6/R2**3).sum(); near=R2<196.0
    else:
        rc=rc or 0.5*box.min(); m=R2<rc*rc; V=box.prod(); E['six']=-(law.c6/R2[m]**3).sum()-(0.0 if slab else law.c6*n*n/V*2*np.pi/(3*rc**3)); near=R2<196.0
    i,j,t=I[near],J[near],to[near]; E['walls']=walls(law,P,i,j,t).sum(); E['pair']=pairfunc(law,P,A,S,i,j,t).sum()
    # charges and the field at every site
    Q=law.Q; F=np.zeros((n,3,3)); ch=0.0; k0=0.0 if box is None else kr/rc; M=S[:,0]
    sel=np.ones(len(I),bool) if box is None else (R2<(rc+4)**2)
    a_,b_,tt=I[sel],J[sel],to[sel]; tw=2*k0/np.sqrt(np.pi); keep=[]
    for a in range(3):
        for b in range(3):
            s=S[a_,a]-(S[b_,b]+tt); r2=dot(s,s); r=np.sqrt(r2); b1,b2,p=small(r2,law.rs)
            if box is not None:
                g=np.exp(-(k0*r)**2); er=erfc(k0*r)-1.0; p=p+er/r; b1=b1+er/(r2*r)+tw*g/r2; b2=b2+3*er/(r2*r2*r)+tw*g*(3/r2+2*k0*k0)/r2; z=(r<rc); 
                p,b1,b2=p*z,b1*z,b2*z
            ch+=(Q[a]*Q[b]*p).sum(); f=b1[:,None]*s
            for c in range(3): F[:,a,c]+=np.bincount(a_,Q[b]*f[:,c],n); F[:,b,c]-=np.bincount(b_,Q[a]*f[:,c],n)
            if a==0 and b==0: keep=(s,b1,b2)
    if box is not None:
        km=2*k0*kr; nm=np.ceil(km*box/(2*np.pi)).astype(int); g=np.array(np.meshgrid(*[np.arange(-m,m+1) for m in nm],indexing='ij')).reshape(3,-1).T; g=g[(g[:,0]>0)|((g[:,0]==0)&(g[:,1]>0))|((g[:,0]==0)&(g[:,1]==0)&(g[:,2]>0))]; K=2*np.pi*g/box; K2=dot(K,K); ok=K2<km*km; K,K2=K[ok],K2[ok]; gk=4*np.pi/V*np.exp(-K2/(4*k0*k0))/K2*2   # half of k space, twice
        ph=np.exp(1j*(S.reshape(-1,3)@K.T)); q=np.tile(Q,n); sk=(q[:,None]*ph).sum(0); ch+=0.5*(gk*np.abs(sk)**2).sum()-k0/np.sqrt(np.pi)*(q*q).sum()
        im=(ph*np.conj(sk)[None]).imag; F+=(((im*gk)@K)).reshape(n,3,3)   # minus the slope of the smooth potential
        for a in range(3):   # a water's own other sites come out whole
            for b in range(3):
                if a!=b: s=S[:,a]-S[:,b]; r2=dot(s,s); r=np.sqrt(r2); er=erfc(k0*r)-1.0; p=er/r; b1=er/(r2*r)+tw*np.exp(-(k0*r)**2)/r2; ch+=0.5*(Q[a]*Q[b]*p).sum(); F[:,a]+=Q[b]*b1[:,None]*s
        ps=np.exp(1j*(M@K.T))
        if slab: Mz=(q*S.reshape(-1,3)[:,2]).sum(); ch+=2*np.pi/V*Mz**2; F[:,:,2]-=4*np.pi/V*Mz
    E['charges']=ch
    s,b1,b2=keep
    def push(m):
        G=np.zeros((n,3)); u=(b2*dot(m[b_],s))[:,None]*s-b1[:,None]*m[b_]; w=(b2*dot(m[a_],s))[:,None]*s-b1[:,None]*m[a_]
        for c in range(3): G[:,c]+=np.bincount(a_,u[:,c],n)+np.bincount(b_,w[:,c],n)
        if box is not None: mk=((m@K.T)*ps).sum(0); G-=((ps*np.conj(mk)[None]).real*gk)@K; G+=4*k0**3/(3*np.sqrt(np.pi))*m; G[:,2]-=(4*np.pi/V*m[:,2].sum() if slab else 0.0)
        return G
    bent=lambda e:np.einsum('nac,na->nc',A,law.bend*np.einsum('nac,nc->na',A,e)); m0=bent(F[:,0]); b=(F[:,0]*m0).sum(); m=m0; 
    for _ in range(2): G=push(m); b+=(m0*G).sum(); m=bent(G)
    E['bend']=-0.5*b
    # the near third
    allv=[np.zeros((n,k)) for k in KIN]; felt(A,F,allv); e=0.0
    for x,y,tx in ((i,j,t),(j,i,-t)):
        v,on=gathered(law,P,A,S,x,y,tx)
        for k in range(4):
            for c in range(KIN[k]): allv[k][:,c]+=np.bincount(x,v[k][:,c],n)
        f=np.zeros((len(x),3,3))
        for a in range(3):
            for b in range(3): s=S[x,a]-(S[y,b]+tx); b1,_,_=small(dot(s,s),law.rs); f[:,a]+=(Q[b]*b1)[:,None]*s
        felt(A[x],f,v,on)
        for k in range(4): e-=np.einsum('np,pq,nq->',v[k],law.C[k]-law.D[k],v[k])
    for k in range(4): e+=np.einsum('np,pq,nq->',allv[k],law.C[k],allv[k])
    E['near']=0.5*e
    # the far third over the seats under 14 bohr
    dd=M[J]-M[I]; dd=dd+(0 if box is None else -box*np.round(dd/box)); rr=np.sqrt(dot(dd,dd)); l=rr<14.0; W=np.zeros((n,n,3)); W[I[l],J[l]]=dd[l]; W[J[l],I[l]]=-dd[l]; X=np.zeros((n,n)); X[I[l],J[l]]=rr[l]; X[J[l],I[l]]=rr[l]
    fun=lambda r:fade(r,12.1,14)*(1-np.exp(-law.damp*r)*sum((law.damp*r)**m/factorial(m) for m in range(7)))/r**3; fa=0.0
    for w in range(n):
        nb=np.where((X[w]>0)&(np.arange(n)>w))[0]
        if len(nb)<2: continue
        u=W[w,nb]; ru=X[w,nb]; a,b=np.triu_indices(len(nb),1); q=X[nb[a],nb[b]]; g=q>0; a,b,q=a[g],b[g],q[g]
        if box is not None:   # the image that stands beside both
            z=np.abs(np.sqrt(((u[a]-u[b])**2).sum(1))-q)<1e-6; a,b,q=a[z],b[z],q[z]
        x,y,z=ru[a]**2,ru[b]**2,q*q; turn=(x+y-z)*(x+z-y)*(y+z-x)/(8*x*y*z); fa+=(law.c9*fun(ru[a])*fun(ru[b])*fun(q)*(1+3*turn)).sum()
    E['far']=fa; tot=sum(E.values()); return (tot,E) if parts else tot
