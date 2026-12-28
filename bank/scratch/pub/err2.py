# the law's error on a pair as a function of its places, learnt from the published solves (a symmetric Gaussian kernel), then summed over the published liquid's own pairs
import sys,json,time,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; sys.path.insert(0,S+'boxes'); import law7box as LB
src=open(S+'pub/read2.py').read().split("\nif __name__")[0]; exec(src)
law=LB.Law(S+'boxes/rigid.json'); B=LB.B0
def feat(Y):   # n,6,3 stiff, angstrom -> n,9 : O-O, O-Ha,O-Hb (A gives), .. as a 3x3 table of exp(-d/lam)
    d=np.linalg.norm(Y[:,:3,None]-Y[:,None,3:],axis=-1); return d
LAM=1.6
def phi(d): return np.exp(-(d-3.0)/LAM).astype(np.float32)
PERM=[(a,b,t) for t in (0,1) for a in ((0,1,2),(0,2,1)) for b in ((0,1,2),(0,2,1))]
def perms(f): # n,3,3 -> 8,n,9
    out=[]
    for a,b,t in PERM:
        g=f[:,a][:,:,b]; g=np.swapaxes(g,1,2) if t else g; out.append(g.reshape(len(f),9))
    return out
WT=np.array([1.0,0.7,0.7,0.7,0.5,0.5,0.7,0.5,0.5],np.float32)
def kern(F,G8,sig):   # F n,9 ; G8 list of 8 (m,9)
    F=F*WT; K=0; n2=(F**2).sum(1)[:,None]
    for G in G8: H=G*WT; K=K+np.exp(-np.maximum(n2+(H**2).sum(1)[None]-2*F@H.T,0)/(2*sig*sig))
    return K/8
if __name__=='__main__':
    X6=np.stack([LB.rigid(x0[:,:3]/B,law),LB.rigid(x0[:,3:]/B,law)],1).reshape(-1,6,3)*B; off=mine-pub; ok=(pub<12)&(R>2.45); X6=X6[ok]; y=off[ok]; Ro=R[ok]; print(len(y),'pairs, mean',y.mean(),'rms',np.sqrt((y**2).mean()))
    from scipy.linalg import cho_factor,cho_solve
    rng=np.random.default_rng(0); o=rng.permutation(len(y)); te=o[:1200]; tr=o[1200:1200+int(sys.argv[1])]; D=feat(X6); f=phi(D); F=f.reshape(len(f),9); P8=perms(f)
    for sig in [float(v) for v in sys.argv[2].split(',')]:
        t=time.time(); K=kern(F[tr],[g[tr] for g in P8],sig).astype(np.float64); Kt=kern(F[te],[g[tr] for g in P8],sig)
        for lam in [float(v) for v in sys.argv[3].split(',')]:
            a=cho_solve(cho_factor(K+lam*np.eye(len(tr))),y[tr]); r=y[te]-Kt@a; print('sig',sig,'lam',lam,'held out rms %.4f of %.4f; mean %.4f'%(np.sqrt((r**2).mean()),np.sqrt((y[te]**2).mean()),r.mean()),end=' | ')
            for lo,hi in ((2.45,3.1),(3.1,4),(4,5),(5,8)): m=(Ro[te]>=lo)&(Ro[te]<hi); print('%.1f %.4f/%.4f'%(lo,np.sqrt((r[m]**2).mean()),np.sqrt((y[te][m]**2).mean())),end=' ')
            print('%.0f s'%(time.time()-t),flush=True)
