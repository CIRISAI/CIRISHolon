import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); from sets import *
for kind in ('10_MB-polRefOrthogonalIce_Ice_Ih',):
    names,t=sets(kind); n=len(t)//3
    for p in names[:12]:
        b,e,v,c=[ld(p+k+'.npy.bz2') for k in ('box','energy','virial','coord')]; i=np.array([float(x) for x in bz2.open(D+p+'test_idx.dat.bz2').read().split()]).astype(int); o=np.argsort(i); B=b.reshape(-1,3,3).diagonal(axis1=1,axis2=2); V=B.prod(1); rho=n*18.01528/6.02214076e23/(V*1e-24); E=e.ravel()/n*96.48533212
        r=c.reshape(len(e),-1,3,3); d=r[:,:,1:]-r[:,:,:1]; d-=B[:,None,None]*np.round(d/B[:,None,None]); a=np.sqrt((d**2).sum(-1)); sd=a.std((1,2)); half=len(o)//2
        print(p[-8:-1],'idx',i.min(),i.max(),'E by time',np.round([E[o[k::1]][q*10:(q+1)*10].mean() for k in (0,) for q in range(8)],2),'rho',np.round([rho[o][q*10:(q+1)*10].mean() for q in range(8)],4),'arm sd',np.round([sd[o][q*10:(q+1)*10].mean() for q in range(8)],4),'corr E,armsd %.2f'%np.corrcoef(E,sd)[0,1])
