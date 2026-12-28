# which answer holds the solved triples and fours: points that bend on the oxygen's seat or on all three atoms, softened at a radius
import json,glob,itertools,sys,numpy as np
from scipy.optimize import least_squares
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; P=np.load(D+'P24.npy'); KJ=2625.499639; q0,d0=0.579895239448743,0.4988419285376877; AL=np.array([10.32908460526162,8.724835460629343,9.992929227408208]); arm,s,c=1.826444257670242,0.78766998466527,0.6160973910490234
L={(a['i'],a['vol']):a for f in glob.glob(D+'fourab_*.jsonl') for a in map(json.loads,open(f))}; I=sorted(i for i,v in L if v==1.0); P=P[I]; F4=np.array([L[i,1.0]['four'] for i in I]); T3=np.array([[t[:2] for t in L[i,1.0]['three']] for i in I]); C3=list(itertools.combinations(range(4),3)); C2=list(itertools.combinations(range(4),2))
def axes(w): x=(w[...,1,:]-w[...,2,:])/(2*arm*s); z=(w[...,1,:]+w[...,2,:]-2*w[...,0,:])/(2*arm*c); return np.stack([x,np.cross(z,x),z],-1)
A=axes(P)
def damp(r,a):          # Thole's exponential softening: a in 1/bohr^... on r^3/a^3
    u=(r/a)**3; e=np.exp(-u); return 1-e,1-(1+u)*e
def energy(P,A,par,sub):  # sub: which waters; par: dict
    P=P[:,sub]; A=A[:,sub]; n,m=P.shape[:2]; seat=P[:,:,0]+A[...,2]*d0; src=np.stack([seat,P[:,:,1],P[:,:,2]],2); qs=np.array([-2*q0,q0,q0])
    if par['kind']=='one': site=(P[:,:,0]+A[...,2]*par['seat'])[:,:,None]; al=np.einsum('nmij,j,nmkj->nmik',A,AL*par.get('scale',1.0),A)[:,:,None]; wid=np.array([par['w']])
    else:
        site=P; ah=par['aH']; tot=AL; # hydrogens take ah each along isotropic, the oxygen the rest
        aO=np.einsum('nmij,j,nmkj->nmik',A,tot-2*ah,A); aH=np.broadcast_to(ah*np.eye(3),(n,m,3,3)); al=np.stack([aO,aH,aH],2); wid=np.array([par['w'],par['wH'],par['wH']])
    k=site.shape[2]; N=m*k; S=site.reshape(n,N,3); W=np.tile(wid,m); own=np.repeat(np.arange(m),k); al=al.reshape(n,N,3,3)
    v=S[:,:,None,None]-src[:,None]; r2=(v**2).sum(-1); r=np.where(own[None,:,None,None]==np.arange(m)[None,None,:,None],1.0,np.sqrt(r2)); f1,_=damp(r,W[None,:,None,None]*par.get('q',1.0)); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,qs,(own[:,None]!=np.arange(m)[None]).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*N); x=np.linalg.solve(M,b[...,None])[...,0]; return -0.5*(b*x).sum(-1)*KJ
def nbody(par):
    e2={c_:energy(P,A,par,list(c_)) for c_ in C2}; e3={c_:energy(P,A,par,list(c_)) for c_ in C3}; e4=energy(P,A,par,[0,1,2,3])
    t={c_:e3[c_]-sum(e2[x] for x in itertools.combinations(c_,2)) for c_ in C3}; return np.stack([t[c_] for c_ in C3],1),e4-sum(e2.values())-sum(t.values())
def show(nm,par):
    t,f=nbody(par); k=1; s3=T3[...,k].ravel(); s4=F4[:,k]; print('%-34s triples: rms left %.2f of %.2f, slope %.2f | fours: rms left %.3f of %.3f, slope %.2f, r %.2f, mean %.3f of %.3f'%(nm,((t.ravel()-s3)**2).mean()**.5,(s3**2).mean()**.5,(t.ravel()@s3)/(t.ravel()@t.ravel()),((f-s4)**2).mean()**.5,(s4**2).mean()**.5,(f@s4)/(f@f),np.corrcoef(f,s4)[0,1],f.mean(),s4.mean()),flush=True); return t,f
if __name__=='__main__':
    print(len(I),'fours')
    for w in (3.0,2.5,2.0,1.5,1.0): show('one point at the seat, width %.1f'%w,dict(kind='one',seat=d0,w=w))
    for ah in (1.5,2.5):
        for w,wH in ((2.5,2.0),(2.0,1.5),(1.5,1.2),(1.5,1.0)): show('three points aH %.1f widths %.1f %.1f'%(ah,w,wH),dict(kind='three',aH=ah,w=w,wH=wH))
