# both forms with every solve that stands: left out by whole groups; the sum a molecule by all draws; what is left on the fresh draws
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through3.py').read().split("\nif __name__")[0])
P0=G.copy(); dG=np.diag(np.diag(G))
def fitp(k,lam,eps): w=1/size[sh[k]]; B=A[k]*w[:,None]; return cho_solve(cho_factor(B.T@B+lam*(P0+eps*dG)),B.T@(y[k]*w))
if __name__=='__main__':
    CF=former(1e-3); nf=10; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]; p={'laid':np.full(n,np.nan),'columns':np.full(n,np.nan)}
    for q in range(nf):
        te=f==q; tr=np.where(~te)[0]; p['laid'][te]=A[te]@back(CF,lay(NS['Form'](T.take(~te),y[~te],U8,1.0,0.08,0.002))); p['columns'][te]=A[te]@fitp(tr,30,1.0)
    B_={'laid':back(CF,lay(NS['Form'](T,y,U8,1.0,0.08,0.002))),'columns':fitp(np.arange(n),30,1.0)}; np.savez(D+'b4.npz',**B_)
    print(n,'rows; left out rms',{k:round(((y-v)**2).mean()**.5,4) for k,v in p.items()})
    for k in('ice','liq'):
        e,m=left(y,k); print(k,'nothing laid: left on %d fresh draws %+.3f +- %.3f | %+.2f +- %.2f'%((m,)+tuple(e)))
        for name in B_:
            a,c,w=both(B_[name],k); e,m=left(y-p[name],k); tot=(w[0]+e[0],(w[1]**2+e[1]**2)**.5,w[2]+e[2],(w[3]**2+e[3]**2)**.5)
            print('  %-8s the form by all draws %+.3f +- %.3f | %+.2f +- %.2f ; left on %d draws %+.3f +- %.3f | %+.2f +- %.2f ; whole %+.3f +- %.3f | %+.2f +- %.2f'%((name,)+tuple(w)+(m,)+tuple(e)+tot))
        d=mg(drawsum(SA@(B_['laid']-B_['columns']),k)); print('  laid less columns, paired %+.3f +- %.3f | %+.2f +- %.2f'%tuple(d))
