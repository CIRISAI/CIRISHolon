# The two forms that stand, and the scorer. Import from another folder:  sys.path.insert(0, PACK); import forms
# A form is a function f(P) -> kJ/mol, P of shape (k, m, 3, 3): k groups of m waters, atoms O H H, bohr. f gives the whole
# answer of the group beyond the permanent charges' own pairs (the induction energy, or any many-body energy; what pairs and
# threes hold of it falls out of the score, which reads sets of four and more alone).
import itertools, os, numpy as np
PACK = os.path.dirname(os.path.abspath(__file__)); KJ = 2625.499639479163; B0 = 0.529177210903
seat0 = 0.4988419285376877; arm, s_, c_ = 1.826444257670242, 0.78766998466527, 0.6160973910490234
LAW = dict(mu=0.72653, al=(10.32908460526162, 8.724835460629343, 9.992929227408208))   # the law's own strengths (the true molecule's)
FOUR = dict(mu=0.8078, al=(8.585, 7.125, 7.695))      # a lone water by the mean field in the solved fours' functions
CROWD = dict(mu=0.7952, al=(9.167, 7.673, 8.320))     # the same in the solved crowds' functions
def axes(w): x=(w[...,1,:]-w[...,2,:])/(2*arm*s_); z=(w[...,1,:]+w[...,2,:]-2*w[...,0,:])/(2*arm*c_); return np.stack([x,np.cross(z,x),z],-1)
def bs(r2,RS):
    r=np.sqrt(r2); u=r2/RS**2; near=r<RS; return np.where(near,(4.375-u*(5.25-1.875*u))/RS**3,1/(r2*r)),np.where(near,(10.5-7.5*u)/RS**5,3/(r2*r2*r))
def rounds(P,w,RS=3.8,K=2,seat=seat0):
    'the law\'s form: one dipole a water on its bent seat, charges -2q q q, softened at RS bohr, K rounds of answers (K=None: to the end)'
    n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*seat; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),RS); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q,(~same).astype(float))
    v=st[:,:,None]-st[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    A=np.zeros((n,3*m,3*m))
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    b=E.reshape(n,3*m,1); m0=A@b
    if K is None: return -0.5*(b*np.linalg.solve(np.eye(3*m)-A@T,m0)).sum((1,2))*KJ
    k=m0; tot=(b*m0).sum((1,2))
    for _ in range(K-1): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    g=T@k; return -0.5*(tot+(m0*g).sum((1,2)))*KJ
def soft(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
PAR=np.array([4.07306,1.44805,1.21848,1.64599,2.34249,-0.15810])
def atoms(P,w,p=PAR):
    'three dipoles a water, one on each atom, to the end; p = bending of a hydrogen along its arm, across it (bohr^3), softening on O and H (bohr), a factor on the dipoles\' softening, the seat\'s shift. A water\'s own three dipoles do not answer each other. Formed on 260 of the largest fours alone.'
    aL,aT,wo,wh,wf,ds=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); AL=np.array(w['al']); S=P.reshape(n,N,3); W=np.tile([wo,wh,wh],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax)
    al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=seat0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=soft(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=soft(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    A=np.zeros((n,3*N,3*N))
    for a in range(N): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    T=T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); b=E.reshape(n,3*N,1); return -0.5*(b*np.linalg.solve(np.eye(3*N)-A@T,A@b)).sum((1,2))*KJ
# ---- the sums of sets of four and more that hold water 0 -----------------------------------------------------------
def fourth(P,f):        # the four-body part of (k,4,3,3)
    g=lambda t:np.concatenate([f(P[a:a+1000][:,list(t)]) for a in range(0,len(P),1000)]); c=itertools.combinations
    return g((0,1,2,3))-sum(g(t) for t in c(range(4),3))+sum(g(t) for t in c(range(4),2))
def past(P,f):          # one crowd (m,3,3), the middle water first: whole less rest less water 0's pairs less its threes
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum()-e3.sum()
es=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1)          # the energy at the middle, the slope in ln V
def crowds(): return np.load(PACK+'/crowds.npz')
def fours(): return np.load(PACK+'/fours.npz')
def on(z,n,f,which=None): I=range(len(z[f'i{n}'])) if which is None else which; return np.array([[past(z[f'P{n}'][i][a],f) for a in (0,1)] for i in I])
def table(f4,fc,sizes=(5,9,17),say=print):
    'f4: the form at FOUR strengths; fc: at CROWD strengths. Prints how the solves stand beside them; returns the numbers.'
    q=fours(); X=np.stack([fourth(q['P'][:,a],f4) for a in (0,1)],1); Y=q['four']; out={}
    for k in ('drawn','star','path'):
        for n in ('ice240','liq300'):
            s=(q['kind']==k)&(q['name']==n); x,y=es(X[s]),es(Y[s]); d=y-x; out[k,n]=d; say('fours %-5s %-6s %4d: size %.4f | %.3f, left %.4f | %.3f, solved over it %.2f | %.2f'%(k,n,s.sum(),*np.sqrt((y**2).mean(0)),*np.sqrt((d**2).mean(0)),*((x*y).sum(0)/(x*x).sum(0))))
    z=crowds()
    for n in sizes:
        X=es(on(z,n,fc)); Y=es(z[f'past{n}'])
        for ph in ('liq300','liq260','ice240'):
            s=z[f'name{n}']==ph; k=s.sum()
            if k<4: continue
            d=Y[s]-X[s]; r=k**.5; out[n,ph]=d; say('crowds of %2d %-6s %3d: solved %+.3f | %+.2f, solved less form %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f, corr %.2f %.2f'%(n,ph,k,*Y[s].mean(0),d[:,0].mean(),d[:,0].std(ddof=1)/r,d[:,1].mean(),d[:,1].std(ddof=1)/r,*np.sqrt((d**2).mean(0)),*(np.corrcoef(X[s][:,a],Y[s][:,a])[0,1] for a in (0,1))))
    return out
if __name__=='__main__':
    print('the law\'s two rounds'); table(lambda P:rounds(P,FOUR),lambda P:rounds(P,CROWD)); print('three atoms, to the end'); table(lambda P:atoms(P,FOUR),lambda P:atoms(P,CROWD))
