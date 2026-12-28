# four waters of ice at rest past their triples: the law's own answer (three orders of the charges and bent seats) summed over every four that hold a middle water, by how they are bonded, at three volumes
import json,sys,itertools,numpy as np
sys.argv=['crowd.py']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/crowd.py').read().split("if __name__=='__main__':")[0])
I='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/frames/rest.json'
def load(v=1.0):
    f=json.load(open(I)); f=f if isinstance(f,dict) else {'frames':f}; fr=f['frames'][0] if 'frames' in f else f; r=np.array(fr['r']).reshape(-1,3,3)/B0; side=fr['side']/B0; k=v**(1/3); O=r[:,:1]; return O*k+(r-O),side*k
def parts(W):       # n sets of m waters: seats, F0 by source, tensors
    pass
def energy_sets(P,orders=3):   # P: (n,m,3,3) places of m waters; the answer's energy a set, by three orders or whole
    n,m=P.shape[:2]; Rm=axes(P); seat=P[:,:,0]+Rm[...,2]*d; A=np.einsum('nmij,j,nmkj->nmik',Rm,AL,Rm); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); qs=np.array([-2*q0,q0,q0]); F=np.zeros((n,m,3)); T=np.zeros((n,3*m,3*m))
    for a in range(m):
        for b in range(m):
            if a==b: continue
            F[:,a]+=field(seat[:,a,None],src[:,b],qs).sum(1); T[:,3*a:3*a+3,3*b:3*b+3]=tens(seat[:,a],seat[:,b])
    m0=np.einsum('nmij,nmj->nmi',A,F)
    if orders==0:
        M=-T.copy(); Ai=np.linalg.inv(A)
        for a in range(m): M[:,3*a:3*a+3,3*a:3*a+3]=Ai[:,a]
        x=np.linalg.solve(M,F.reshape(n,-1,1))[...,0]; return -0.5*(F.reshape(n,-1)*x).sum(-1)*KJ
    f=lambda x: np.einsum('nij,nj->ni',T,x.reshape(n,-1)).reshape(n,m,3); G0=f(m0); m1=np.einsum('nmij,nmj->nmi',A,G0); G1=f(m1); return -0.5*((F*m0).sum((1,2))+(m0*G0).sum((1,2))+(m0*G1).sum((1,2)))*KJ
def past3(P,orders=3):
    m=P.shape[1]; e=energy_sets(P,orders)
    for k in range(2,m): 
        s=(-1)**(m-k)
        for c in itertools.combinations(range(m),k): e=e+s*energy_sets(P[:,list(c)],orders)
    return e
def bonded(r,O_,side):      # i gives j: a hydrogen of i under 4.6 bohr from the oxygen of j
    n=len(r); v=O_[None]-O_[:,None]; v[...,:2]-=side*np.round(v[...,:2]/side); R=np.linalg.norm(v,axis=-1); return v,R
if __name__!='x':
    for v in (1.0,0.98,1.02):
        r,side=load(v); O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2]))); picks=mid[:60:10]; tot=[]
        for w in picks:
            X,W=crowd(r,side,w,14.0*v**(1/3)); P=np.concatenate([X[None],W]); n=len(P); D=np.linalg.norm(P[:,None,0]-P[None,:,0],axis=-1); near=(D<5.6*v**(1/3))&(D>0); idx=np.array(list(itertools.combinations(range(1,n),3))); idx=np.concatenate([np.zeros((len(idx),1),int),idx],1)
            links=sum(near[idx[:,a],idx[:,b]].astype(int) for a,b in itertools.combinations(range(4),2)); e=np.concatenate([past3(P[idx[k:k+4000]]) for k in range(0,len(idx),4000)]); ew=np.concatenate([past3(P[idx[k:k+4000]],0) for k in range(0,len(idx),4000)]) if v==1.0 else e*0
            tot.append([e.sum()/4,*[e[links==q].sum()/4 for q in (0,1,2,3)],(links==3).sum()/4,ew.sum()/4])
        t=np.array(tot); print(f'volume {v}: a molecule holds past its triples, among fours, {t[:,0].mean():.3f} ± {t[:,0].std(ddof=1)/len(t)**.5:.3f} kJ/mol; by bonds in the four 0,1,2,3: {t[:,1:5].mean(0).round(3)}; bonded fours a molecule {t[:,5].mean():.1f}; whole orders {t[:,6].mean():.3f}',flush=True)
