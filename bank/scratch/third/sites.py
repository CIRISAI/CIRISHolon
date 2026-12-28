# which form of the field's answer carries the solved fours at the solves' own strength: one seat, the bending shared among the three atoms, the charges' and the dipoles' pulls softened apart; nothing free but the few numbers named, the lone water's dipole and bending held to the solves'
import json,sys,itertools,time,numpy as np
from scipy.optimize import least_squares
sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/strength.py').read().split("\nif __name__")[0])
def soft(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
def spread(P,w,p):      # p = share of the bending on each hydrogen along its bond aL, across aT (bohr^3), charges' softening on oxygen wo and hydrogen wh, dipoles' softening factor wf, the charge's seat shift ds
    aL,aT,wo,wh,wf,ds=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); AL=np.array(w['al']); S=P.reshape(n,N,3); W=np.tile([wo,wh,wh],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax)
    # the three atoms' dipoles inside one water do not answer each other: the whole bending is the held one
    al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=d0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=soft(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=soft(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    A=np.zeros((n,3*N,3*N)); 
    for a in range(N): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    T=T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); b=E.reshape(n,3*N,1); mu=np.linalg.solve(np.eye(3*N)-A@T,A@b); return -0.5*(b*mu).sum((1,2))*KJ
def four2(P,f):
    e={t:np.concatenate([f(P[a:a+1000,list(t)]) for a in range(0,len(P),1000)]) for m in (2,3,4) for t in itertools.combinations(range(4),m)}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
def main():
    data={n:load(n,k,f) for n,k,f in SETS}; t0=time.time(); size={n:np.abs(E).max(1) for n,(P,E,ch) in data.items()}; pick={n:np.argsort(-size[n])[:260][::2] for n in data}
    def rest(p): return np.concatenate([((np.stack([four2(at(P[pick[n]],v),lambda q:spread(q,FOUR,p)) for v in (-0.03,0.03)],1)-E[pick[n]])/0.05).ravel() for n,(P,E,ch) in data.items()])
    p0=[2.0,1.0,2.5,2.0,1.0,0.0]; lo=[0,0,0.3,0.3,0.3,-0.4]; hi=[6,4,6,6,3,0.45]; r=least_squares(rest,p0,bounds=(lo,hi),diff_step=1e-3,max_nfev=14); print('along %.2f across %.2f, softening O %.2f H %.2f, dipoles x %.2f, seat %+.2f'%tuple(r.x),'cost',round(r.cost,1),round(time.time()-t0),'s',flush=True); np.save(D+'third/sites.npy',r.x)
    for n,(P,E,ch) in data.items():
        m=np.stack([four2(at(P,v),lambda q:spread(q,FOUR,r.x)) for v in (-0.03,0.03)],1); c=(E*m).sum()/(m*m).sum(); print(n,'solved over it %.3f, left %.4f of %.4f, sum left %s'%(c,((E-m)**2).mean()**.5,(E**2).mean()**.5,left(E-m,ch)),'; by size',' '.join('%.2f-%.2f: %.2f (%.4f)'%(a,b,(E*m)[k].sum()/(m*m)[k].sum(),((E-m)[k]**2).mean()**.5) for a,b in ((0.01,0.03),(0.03,0.1),(0.1,0.3),(0.3,1)) for k in [(size[n]>=a)&(size[n]<b)]),flush=True)
if __name__=='__main__': main()
