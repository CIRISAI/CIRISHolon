# is what the law's straight answer leaves past three waters the BENT answer of each water's cloud (cubic and quartic in the field on it, a lone water's own numbers, nothing fitted)? first the 840 solved fours, then the whole crowds
import sys,time,glob,json,itertools,numpy as np
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/press_fours.py').read().split("\nif __name__=='__main__':")[0]; exec(src); W17=D+'whole17/'
Y1=z['Y']                       # the fours by the mean field
CROWD=dict(mu=0.7952,al=(9.167,7.673,8.32)); MIX={}
def answerc(P,w,RS=3.8,RC=None,K=2,seat=d0):   # -> two rounds, the end, and the first-order sums of F^3 and F^4 by kinds on the end's own fields
    RC=RS if RC is None else RC; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-seat)); Q_=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*seat; same=np.eye(m,dtype=bool); iv=np.einsum('nmij,j,nmkj->nmik',Ax,1/AL,Ax); al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2)
    v=st[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),RC); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q_,(~same).astype(float))
    v=st[:,:,None]-st[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m); M=-T.copy(); A=np.zeros((n,3*m,3*m))
    for k in range(m): A[:,3*k:3*k+3,3*k:3*k+3]=al[:,k]; M[:,3*k:3*k+3,3*k:3*k+3]=iv[:,k]
    e=E.reshape(n,3*m,1); m0=A@e; k=m0; tot=(e*m0).sum((1,2))
    for _ in range(K): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    mu=np.linalg.solve(M,e); F=(iv@mu.reshape(n,m,3,1))[...,0]; f=np.einsum('nmij,nmi->nmj',Ax,F); x,y,u=f[...,0],f[...,1],f[...,2]
    c3=np.stack([-0.5*x*x*u,-0.5*y*y*u,-u**3/6],-1).sum(1); c4=np.stack([-x**4/24,-y**4/24,-u**4/24,-x*x*y*y/4,-x*x*u*u/4,-y*y*u*u/4],-1).sum(1)
    return np.concatenate([np.stack([-0.5*tot,-0.5*(e*mu).sum((1,2))],1),c3,c4],1)*KJ
def fourc(P,**k):
    e={t:answerc(P[:,list(t)],**k) for m in (1,2,3,4) for t in itertools.combinations(range(4),m) if m>1}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)+e2.shape[1:]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0)
LONE={d['basis']:d['T'] for d in json.load(open(D+'bent/lone.json'))}
def sums(v,b): t=LONE[b]; return v[...,2:5]@np.array([t['201'],t['021'],t['003']]),v[...,5:11]@np.array([t['400'],t['040'],t['004'],t['220'],t['202'],t['022']])
en=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1)
if __name__=='__main__':
    t0=time.time(); print('840 fours by the mean field: %.4f | %.3f'%rms(Y1))
    for tag,w in (('at the crowd\'s strength',CROWD),('at a four\'s strength',FOUR)):
        F=np.stack([fourc(at(P0,v),w=w) for v in (-0.03,0.03)],1)
        for b in ('crowd','aug-cc-pvtz'):
            c3,c4=sums(F,b)
            for k,nm in ((0,'two rounds'),(1,'the end')):
                R=Y1-F[:,:,k]; X=np.stack([c3,c4],-1); one_=lambda x:((R*x).sum()/(x*x).sum()); w2,*_=np.linalg.lstsq(X.reshape(-1,2),R.reshape(-1),rcond=None)
                print('%-24s %-12s %-10s left %.4f | %.3f; the cubic part is %.4f | %.3f, wanted %.2f of it, then left %.4f | %.3f; with cubic whole %.4f | %.3f; both whole %.4f | %.3f; free %.2f and %.2f: %.4f | %.3f'%((tag,b,nm)+rms(R)+rms(c3)+(one_(c3),)+rms(R-one_(c3)*c3)+rms(R-c3)+rms(R-c3-c4)+tuple(w2)+rms(R-X@w2)))
    print(round(time.time()-t0,1),'s')
