# can one seat a water carry the solved fours once its pulls are strengthened near? the charges' pull on the seat times 1 + Ac exp(-(r-3.6)/lc), the dipoles' two parts times 1 + A exp(-(r-5.3)/l), the lone water's strength held; two rounds or the end
import json,sys,itertools,time,numpy as np
from scipy.optimize import least_squares
sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/strength.py').read().split("\nif __name__")[0])
def seat1(P,w,p,K=2):
    Ac,lc,A1,A2,l,ds,RS=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); seat=d0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*seat; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; r2=np.where(same[None,:,:,None],1.0,(v**2).sum(-1)); b1,_=bs(r2,RS); b1=b1*(1+Ac*np.exp(-np.clip((np.sqrt(r2)-3.6)/lc,-1,50))); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q,(~same).astype(float))
    v=st[:,:,None]-st[:,None]; r2=np.where(same[None],1.0,(v**2).sum(-1)); b1,b2=bs(r2,RS); g=np.exp(-np.clip((np.sqrt(r2)-5.3)/l,-1,50)); b1=b1*(1+A1*g); b2=b2*(1+A2*g); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m); A=np.zeros((n,3*m,3*m))
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    b=E.reshape(n,3*m,1); m0=A@b
    if K is None: return -0.5*(b*np.linalg.solve(np.eye(3*m)-A@T,m0)).sum((1,2))*KJ
    k=m0; tot=(b*m0).sum((1,2))
    for _ in range(K): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    return -0.5*tot*KJ
def four2(P,f):
    e={t:np.concatenate([f(P[a:a+1000,list(t)]) for a in range(0,len(P),1000)]) for m in (2,3,4) for t in itertools.combinations(range(4),m)}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
def main():
    data={n:load(n,k,f) for n,k,f in SETS}; t0=time.time(); size={n:np.abs(E).max(1) for n,(P,E,ch) in data.items()}; pick={n:np.argsort(-size[n])[:600][::2] for n in data}
    for K,tag in ((2,'two rounds'),(None,'the end')):
        def rest(p): return np.concatenate([((np.stack([four2(at(P[pick[n]],v),lambda q:seat1(q,FOUR,p,K)) for v in (-0.03,0.03)],1)-E[pick[n]])/0.05).ravel() for n,(P,E,ch) in data.items()])
        p0=[0.05,1.5,0.1,0.1,2.0,0.0,3.0]; lo=[-0.5,0.3,-0.6,-0.6,0.5,-0.5,1.0]; hi=[1.0,6,1.5,1.5,8,0.6,3.8]; r=least_squares(rest,p0,bounds=(lo,hi),diff_step=1e-3,max_nfev=30); print(tag,'charges +%.2f over %.1f, dipoles +%.2f +%.2f over %.1f, seat %+.2f, softening %.2f'%tuple(r.x),'cost',round(r.cost,1),round(time.time()-t0),'s',flush=True); np.save(D+'third/seat1_%s.npy'%('two' if K else 'end'),r.x)
        for n,(P,E,ch) in data.items():
            m=np.stack([four2(at(P,v),lambda q:seat1(q,FOUR,r.x,K)) for v in (-0.03,0.03)],1); c=(E*m).sum()/(m*m).sum(); print('  ',n,'solved over it %.3f, left %.4f of %.4f, sum left %s'%(c,((E-m)**2).mean()**.5,(E**2).mean()**.5,left(E-m,ch)),'; by size',' '.join('%.2f-%.2f: %.2f (%.4f)'%(a,b,(E*m)[k].sum()/(m*m)[k].sum(),((E-m)[k]**2).mean()**.5) for a,b in ((0.01,0.03),(0.03,0.1),(0.1,0.3),(0.3,1)) for k in [(size[n]>=a)&(size[n]<b)]),flush=True)
if __name__=='__main__': main()
