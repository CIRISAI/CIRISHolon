# as nearfit.py, but the form is held small over all 28,085 triples of the map (a prior in the space of what the form says, not of its numbers)
import sys; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/nearfit.py').read().split("\nif __name__")[0])
from scipy.linalg import eigh
MP=json.load(open(D+'maprows.json')); mm=mid([r['x'] for r in MP]); msh=np.searchsorted(EDGE,mm); AM=np.fromfile(D+'map.f32',dtype=np.float32).reshape(-1,748)
size=np.array([0.02,0.012,0.012,0.012,0.007,0.004,0.0015])
def gram(sz,pw=1.0):
    G=np.zeros((748,748)); w=1/sz[msh]
    for i in range(0,len(AM),4000): B=AM[i:i+4000].astype(float)*w[i:i+4000,None]; G+=B.T@B
    return G/len(AM)
G=gram(size); s0=1/np.sqrt(np.diag(G)); Gs=G*s0*s0[:,None]; ev,U=eigh(Gs)
def white(eps): return (U/np.sqrt(np.maximum(ev,0)+eps)).T*s0   # Q: columns' space -> whitened, beta = Q^T gamma
def fit(k,Q,lam,mu,xc=None):
    B=A[k]@Q.T; yy=y[k].copy(); w=1/size[sh[k]]
    if xc is not None: B=np.concatenate([B,xc[k]],1)
    B=B*w[:,None]; yy=yy*w; idx={}
    for q,i in enumerate(k):
        if frm[i] in('ice','liq'): idx.setdefault(draws[i],[]).append(q)
    for v in idx.values():
        if len(v)==2: a,b=v; m=((B[a]+B[b])/2**.5).copy(); d=((B[b]-B[a])/2**.5*mu**.5).copy(); B[a],B[b]=m,d; m=(yy[a]+yy[b])/2**.5; d=(yy[b]-yy[a])/2**.5*mu**.5; yy[a],yy[b]=m,d
    K=B@B.T; K[np.diag_indices(len(K))]+=lam; g=B.T@cho_solve(cho_factor(K),yy); return Q.T@g[:Q.shape[0]],g[Q.shape[0]:]
def cv(Q,lam,mu,xc=None,nf=10,seed=1):
    n=len(y); f=np.random.default_rng(seed).integers(0,nf,draws.max()+1)[draws]; p=np.full(n,np.nan)
    for q in range(nf):
        te=np.where(f==q)[0]; b,g=fit(np.where(f!=q)[0],Q,lam,mu,xc); p[te]=A[te]@b+(xc[te]@g if xc is not None else 0)
    return p
if __name__=='__main__':
    fresh=np.isin(frm,('ice','liq')); print('nothing',shells(y,frm=='old'),'| fresh',shells(y,fresh),'rms %.4f'%(y**2).mean()**.5)
    for eps in(1e-1,1e-2,1e-3,1e-4):
        Q=white(eps)
        for lam in(1,10,100,1000,10000):
            r=y-cv(Q,lam,20.0); print('eps %.0e lam %6.0f rms %.4f old'%(eps,lam,(r**2).mean()**.5),shells(r,frm=='old'),'| fresh',shells(r,fresh))
