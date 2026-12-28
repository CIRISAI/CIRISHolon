# a water's bending pressed by its neighbours' clouds: al_i -> al_i * exp(-c * sum_j exp(-a (r_ij - 2.8 A))); its four-body part beside the solved fours (mean field times 1.06), at the law's strength
import sys,itertools,numpy as np,time
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x']; exec(open(D+'third/strength.py').read().split("\nif __name__")[0])
import json; B0=0.529177210903
z=np.load(D+'whole17/second_vs_form.npz',allow_pickle=False); Y=1.06*z['Y']; name=z['name']; Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}; P0=np.array([Q[int(i)]['P'] for i in z['ids']]).reshape(-1,4,3,3)
def answerp(P,w,c,a,b=0.0,RS=3.8,K=2,seat=d0):   # as answer(), each water's bending times exp(-c*S_i), S_i the sum over its neighbours in the set; returns two rounds and the end; b presses the charges the same way (a water's own dipole)
    n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-seat)); Q_=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*seat; same=np.eye(m,dtype=bool)
    r=np.linalg.norm(P[:,:,None,0]-P[:,None,:,0],axis=-1)*B0; s=(np.exp(-a*(r-2.8))*~same).sum(2); f=np.exp(-c*s); h=np.exp(-b*s)
    al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax)*f[...,None,None]; iv=np.einsum('nmij,j,nmkj->nmik',Ax,1/AL,Ax)/f[...,None,None]; src=np.stack([st,P[:,:,1],P[:,:,2]],2)
    v=st[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),RS); E=np.einsum('nimk,nimkx,k,im,nm->nix',b1,v,Q_,(~same).astype(float),h)
    v=st[:,:,None]-st[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    A=np.zeros((n,3*m,3*m)); M=-T.copy()
    for k in range(m): A[:,3*k:3*k+3,3*k:3*k+3]=al[:,k]; M[:,3*k:3*k+3,3*k:3*k+3]=iv[:,k]
    e=E.reshape(n,3*m,1); m0=A@e; k=m0; tot=(e*m0).sum((1,2))
    for _ in range(K): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    return np.stack([-0.5*tot*KJ,-0.5*(e*np.linalg.solve(M,e)).sum((1,2))*KJ],1)
def fourp(P,**k):
    e={t:answerp(P[:,list(t)],**k) for m in (2,3,4) for t in itertools.combinations(range(4),m)}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
rms=lambda d:(np.sqrt((d.mean(1)**2).mean()),np.sqrt((((d[:,1]-d[:,0])/0.06)**2).mean())); one=lambda a,b:(a*b).sum()/(b*b).sum(); sl=lambda d:((d[:,1]-d[:,0])/0.06)
if __name__=='__main__':
    t0=time.time(); print('fours %.4f | %.3f'%rms(Y))
    for a,c,b in ((2.0,0.0,0.0),(2.0,0.1,0.0),(2.0,-0.1,0.0),(1.0,0.1,0.0),(3.0,0.1,0.0),(2.0,0.0,0.05),(2.0,0.0,-0.05)):
        F=np.stack([fourp(at(P0,v),w=LAW,c=c,a=a,b=b) for v in (-0.03,0.03)],1)
        for k,nm in ((0,'two rounds'),(1,'the end')):
            m=F[:,:,k]; x=one(Y,m); print('a %.1f c %+.2f b %+.2f %-10s solved over it %.3f, left %.4f | %.3f, with the factor %.4f | %.3f ; means left ice %+.4f | %+.3f liquid %+.4f | %+.3f'%((a,c,b,nm,x)+rms(Y-m)+rms(Y-x*m)+((Y-m)[name=='ice240'].mean(),sl((Y-m)[name=='ice240']).mean(),(Y-m)[name=='liq300'].mean(),sl((Y-m)[name=='liq300']).mean())),flush=True)
    print(round(time.time()-t0,1),'s')
