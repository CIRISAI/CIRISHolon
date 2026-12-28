# C9's strength in the head and the field's own third at the lone water's strength, the rest laid through the near third's forming; and what the law's second order leaves in the far shells
import time,sys; t0=time.time(); ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through7.py').read().split("\nif __name__")[0])
def reg(t,X,w=None):
    H=X.T@X; c=np.linalg.solve(H,X.T@t); r=t-X@c; h=np.linalg.inv(H); e=np.sqrt(np.diag(h@((X*r[:,None]).T@(X*r[:,None]))@h)); return ' '.join('%+.4f+-%.4f'%(a,b) for a,b in zip(c,e))
b_=B3['fit'][:,0]; F_=B3['fit'][:,2]; ms=mid([r['x'] for r in R]) if 'mid' in globals() else None
print('C9 alone on y less the field\'s -0.029, by the middle side; then both free (field, C9)')
for lo,hi in ((3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.7),(4.0,5.7)):
    k=(ms>=lo)&(ms<hi); print('  %.1f-%.1f %4d rows: C9 %s ; both %s'%(lo,hi,k.sum(),reg(y[k]+0.029*b_[k],F_[k][:,None]),reg(y[k],np.stack([b_[k],F_[k]],1))))
S2=json.load(open(D+'second/second.json')); ms2=mid([r['x'] for r in S2])
for name in ('versus.py',):
    pass
for name,lam,far_ in (('now',30,None),('now',10,None),('tight',10,None),('now',10,-0.21),('now',10,-0.11)):
    P=PR[name]; sz=SZ[name]; pl=np.full(n,np.nan); pq=np.full(n,np.nan); fix=-0.029
    def one(tr):
        if far_ is None: return fitp(tr,lam,sz,P,fix,[2])
        b,_=fitp2(tr,lam,sz,P,fix,far_); return b,np.array([far_])
    def fitp2(k,lam,sz,P,fix,g_):
        w=1/sz[sh[k]]; B=A[k]*w[:,None]; H=B.T@B+lam*(P+np.diag(np.diag(P))); t_=y[k]-fix*b_[k]-g_*F_[k]; return cho_solve(cho_factor(H),B.T@(t_*w)),None
    for q in range(nf):
        te=f==q; tr=np.where(~te)[0]; b,c=one(tr); v=M@b+fix*B3['map'][:,0]; pl[te]=A[te]@back(CF,v)+c[0]*F_[te]; pq[te]=A[te]@back(CF,M@b)+c[0]*F_[te]+fix*b_[te]
    b,c=one(np.arange(n)); bl=back(CF,M@b+fix*B3['map'][:,0]); bq=back(CF,M@b)
    print('%s hold %g C9 %+.3f in the head: left out rms, field laid %.4f, field whole %.4f'%(name,lam,c[0],((y-pl)**2).mean()**.5,((y-pq)**2).mean()**.5),round(time.time()-t0),'s')
    for k in('ice','liq'):
        g1=sums(SA@bl+c[0]*B3['second'][:,2],LA@bl+c[0]*B3['list'][:,2],k); e,m=left(y-pl,k); g2=sums(SA@bq+c[0]*B3['second'][:,2]+fix*B3['second'][:,0],LA@bq+c[0]*B3['list'][:,2]+fix*B3['list'][:,0],k); e2,m=left(y-pq,k)
        print('   %s field laid %+.3f +- %.3f | %+.2f +- %.2f, left %+.3f +- %.3f | %+.2f +- %.2f ; field whole %+.3f +- %.3f | %+.2f +- %.2f, left %+.3f +- %.3f | %+.2f +- %.2f'%((k,)+tuple(g1)+tuple(e)+tuple(g2)+tuple(e2)),flush=True)
