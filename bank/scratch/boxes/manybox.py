from law7box import *
from law7box import Law,small,axes,gathered,felt,pairfunc,KIN
class less:   # one law less another, of the same head
    def __init__(s,l,b):
        s.__dict__.update({k:v for k,v in b.__dict__.items()}); s.C=[x-y for x,y in zip(l.C,b.C)]; s.D=[x-y for x,y in zip(l.D,b.D)]; s.contacts,s.turnings,s.sources,s.pull=l.contacts-b.contacts,l.turnings-b.turnings,l.sources-b.sources,l.pull-b.pull
        assert abs(l.q-b.q)<1e-15 and abs(l.c9-b.c9)<1e-12 and np.allclose(np.array(l.wall),np.array(b.wall)) and np.allclose(l.bend,b.bend), 'two heads'
        s.dc6=l.c6-b.c6
def many(law,laws,P,box=None,rc=None,kr=4.4,slab=False):   # the energy of each law less that of `law`, all of one head: the pair's own function and the near third alone
    n=len(P); A=axes(P,law); S=P.copy(); S[:,0]=(1-2*law.w)*P[:,0]+law.w*(P[:,1]+P[:,2]); O=P[:,0]; I,J=np.triu_indices(n,1); d=O[J]-O[I]; to=np.zeros_like(d) if box is None else -box*np.round(d/box); R2=dot(d+to,d+to); E={}
    if box is None:
        rc=1e9; six=(1/R2**3).sum(); near=R2<196.0
    else:
        rc=rc or 0.5*box.min(); m=R2<rc*rc; V=box.prod(); six=(1/R2[m]**3).sum()+(0.0 if slab else n*n/V*2*np.pi/(3*rc**3)); near=R2<196.0
    i,j,t=I[near],J[near],to[near]; dl=[less(l,law) for l in laws]; EP=np.array([pairfunc(l,P,A,S,i,j,t).sum() for l in dl])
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
    # the near third
    allv=[np.zeros((n,k)) for k in KIN]; felt(A,F,allv); e=np.zeros(len(laws))
    for x,y,tx in ((i,j,t),(j,i,-t)):
        v,on=gathered(law,P,A,S,x,y,tx)
        for k in range(4):
            for c in range(KIN[k]): allv[k][:,c]+=np.bincount(x,v[k][:,c],n)
        f=np.zeros((len(x),3,3))
        for a in range(3):
            for b in range(3): s=S[x,a]-(S[y,b]+tx); b1,_,_=small(dot(s,s),law.rs); f[:,a]+=(Q[b]*b1)[:,None]*s
        felt(A[x],f,v,on)
        G4=[v[k].T@v[k] for k in range(4)]
        for z,l in enumerate(dl): e[z]-=sum((G4[k]*(l.C[k]-l.D[k])).sum() for k in range(4))
    G4=[allv[k].T@allv[k] for k in range(4)]
    for z,l in enumerate(dl): e[z]+=sum((G4[k]*l.C[k]).sum() for k in range(4))
    return EP+0.5*e-np.array([l.dc6 for l in dl])*six
