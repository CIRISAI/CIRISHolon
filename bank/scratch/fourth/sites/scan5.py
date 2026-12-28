import sys; from scan4 import *; import dipfit as DF
def see(tag,D):
    f=lambda p:KN.full(D); r=FT.rest(f,[]); q=DF.rd(D); print('%-60s cost %.0f, dipoles %.0f'%(tag,r@r,q@q)); print('     ',FT.short(f,[]),flush=True)
def joint(tag,fixed,free,sub=8,wd=3.0,nfev=25,parts=(4,5,9)):        # energies and dipoles together
    n=list(free); t=time.time(); fun=lambda p:(lambda D:np.concatenate([FT.rest(lambda q:KN.full(D),[],sub,parts),wd*np.nan_to_num(DF.rd(D),nan=30.)]))({**fixed,**dict(zip(n,p))}); o=least_squares(fun,[free[k][0] for k in n],bounds=([free[k][1] for k in n],[free[k][2] for k in n]),x_scale=[max(abs(free[k][0]),.1) for k in n],diff_step=1e-3,max_nfev=nfev,ftol=1e-4,xtol=1e-4)
    J=o.jac; H=np.linalg.pinv(J.T@J); g=J*o.fun[:,None]; e=np.sqrt(np.abs(np.diag(H@(g.T@g)@H))); print(tag,'|',' '.join('%s %.3f+-%.3f'%(k,a,b) for k,a,b in zip(n,o.x,e)),'(%.0f s)'%(time.time()-t)); D={**fixed,**dict(zip(n,o.x.tolist()))}; see('   ',D); return D
if __name__=='__main__':
    see('formed on dipoles alone: push',dict(L,tO=3.381,tH=3.543,AO=2.005,AH=.371,rho=.803))
    see('formed on dipoles alone: push, charges softened, spread',dict(L,aL=.363,aT=.165,tO=3.07,tH=3.705,AO=1.516,AH=.416,rho=.876,cO=.899,cH=.238))
    PUc=dict(AO=(1.5,-30,60),AH=(.42,-20,30)); C=dict(cO=(.8,.05,1.5))
    joint('joint: push',L,{**T,**PU,**R})
    joint('joint: push, spread',L,{**T,**PU,**R,**W})
    joint('joint: push, spread, O charge softened',L,{**T,**PU,**R,**W,**C})
    joint('joint: push, spread, both charges softened',L,{**T,**PU,**R,**W,**C,'cH':(.4,.05,1.5)})
