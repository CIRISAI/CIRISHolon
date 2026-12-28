# A family of classical answers: induced dipoles on one or three seats a water, softened as wished, solved to the end or for K rounds.
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack')
import numpy as np, forms, itertools
arm,s_,c_,seat0,KJ,axes=forms.arm,forms.s_,forms.c_,forms.seat0,forms.KJ,forms.axes
OWN=dict(mu=0.81703,al=(8.3331,6.7756,7.2873)); AUG=dict(mu=0.79292,al=(9.2046,7.3661,8.1766))
def soft(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e            # Thole's two, exponential in the cube
def gerf(r,a):                                                                             # gaussian clouds of width a
    from scipy.special import erf
    x=r/a; g=2/np.sqrt(np.pi)*x*np.exp(-x*x); f1=erf(x)-g; return f1,f1-2/3*x*x*g
def one(P,w,p,K=None,sf=soft):
    'one dipole a water: p = (seat of the dipole along the axis from O, softening of the charges\' pull from O, from H, softening between dipoles)'
    sd,wo,wh,wd=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-seat0)); Q=np.array([-2*q,q,q]); al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); st=P[:,:,0]+Ax[...,2]*sd; src=np.stack([P[:,:,0]+Ax[...,2]*seat0,P[:,:,1],P[:,:,2]],2); off=~np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; r=np.where(off[None,:,:,None],np.sqrt((v**2).sum(-1)),1.0); f1,_=sf(r,np.array([wo,wh,wh])); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,off.astype(float))
    v=st[:,:,None]-st[:,None]; r=np.where(off[None],np.sqrt((v**2).sum(-1)),1.0); f1,f2=sf(r,wd); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]; return answer(E,al,T,K)
def answer(E,al,T,K):
    n,N=E.shape[:2]; A=np.zeros((n,3*N,3*N))
    for a in range(N): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    T=T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); b=E.reshape(n,3*N,1); m0=A@b
    if K is None: return -0.5*(b*np.linalg.solve(np.eye(3*N)-A@T,m0)).sum((1,2))*KJ
    k=m0; tot=(b*m0).sum((1,2))
    for _ in range(K): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    return -0.5*tot*KJ
def three(P,w,p,K=None,sf=soft):
    'dipoles on O H H: p = (bending of H along its arm, across it, softening of the charges on O seat, on H, of a dipole on O, on H (pairs of widths by the root of squares), shift of the charge seat)'
    aL,aT,qo,qh,do,dh,ds=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); AL=np.array(w['al']); S=P.reshape(n,N,3); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=seat0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2); W=np.tile([do,dh,dh],m); Wq=np.array([qo,qh,qh])
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=sf(r,np.sqrt((W[:,None,None]**2+Wq[None,None]**2)/2)); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; off=own[:,None]!=own[None]; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,f2=sf(r,np.sqrt((W[:,None]**2+W[None]**2)/2)[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]; return answer(E,al,T,K)
SETS=[t for k in (2,3,4) for t in itertools.combinations(range(4),k)]
def split(P,f):          # pairs (k,6), threes (k,4), four (k,) of (k,4,3,3)
    g=lambda t:np.concatenate([f(P[a:a+1000][:,list(t)]) for a in range(0,len(P),1000)]); A={t:g(t) for t in SETS}; two=np.stack([A[t] for t in SETS[:6]],1); p={t:i for i,t in enumerate(SETS)}; e3=np.stack([A[t]-sum(two[:,p[u]] for u in itertools.combinations(t,2)) for t in SETS[6:10]],1); return two,e3,A[SETS[10]]-two.sum(1)-e3.sum(1)
