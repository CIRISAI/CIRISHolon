# where the form past second order leaves the draws' sum: by shells of the middle side, with C9's strength free or not, at three holds
import time; t0=time.time()
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through3.py').read().split("\nif __name__")[0])
P0=G.copy(); dG=np.diag(np.diag(G)); print('laid out',round(time.time()-t0),'s',flush=True)
far=np.array([r['far'] for r in R]); fs=(far**2).mean()**.5
def fitp(k,lam,eps,free):
    w=1/size[sh[k]]; B=A[k]*w[:,None]; H=B.T@B+lam*(P0+eps*dG); g=B.T@(y[k]*w)
    if not free: return cho_solve(cho_factor(H),g),0.0
    e=(far[k]/fs)*w; h=np.zeros((749,749)); h[:748,:748]=H; h[:748,748]=h[748,:748]=B.T@e; h[748,748]=e@e; b=cho_solve(cho_factor(h),np.concatenate([g,[e@(y[k]*w)]])); return b[:748],b[748]/fs
nf=10; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]
def shells(r,k):
    got={}
    for i,q in enumerate(R):
        if q['from']==k: got.setdefault(q['i'],{})[q['s']]=(r[i]/q['chance'],sh[i])
    v=[(d[0][0],d[1][0],d[0][1]) if 0 in d else None for d in got.values() if len(d)==2]; v=[x for x in v if x]; n_=len(v); out=[]
    for s in range(7):
        e=np.array([[a,b] if c==s else [0,0] for a,b,c in v]); m=mg(e); out.append('%d: %+.3f+-%.3f|%+.2f+-%.2f'%(sum(c==s for *_,c in v),*m))
    return '; '.join(out)
for lam,eps,free in ((30,1.0,False),(30,1.0,True),(10,1.0,True),(3,1.0,True)):
    p=np.full(n,np.nan)
    for q in range(nf): te=f==q; tr=np.where(~te)[0]; b,c=fitp(tr,lam,eps,free); p[te]=A[te]@b+c*far[te]
    b,c=fitp(np.arange(n),lam,eps,free); print('hold %g, C9 %s: left out rms %.4f; C9 moved by %+.3f of itself'%(lam,'free' if free else 'kept',((y-p)**2).mean()**.5,c),round(time.time()-t0),'s')
    for k in('ice','liq'):
        a,d,w=both(b,k); e,m=left(y-p,k); print('  %s columns by all draws %+.3f +- %.3f | %+.2f +- %.2f ; left on %d: %+.3f +- %.3f | %+.2f +- %.2f'%((k,)+tuple(w)+(m,)+tuple(e))); print('     by shells',shells(y-p,k),flush=True)
for k in('ice','liq'): print(k,'nothing laid, by shells',shells(y,k))
