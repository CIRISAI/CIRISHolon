import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); from sets import *
for kind in ('10_MB-polRefOrthogonalIce_Ice_Ih','15_Ice_Ih'):
    names,t=sets(kind); p=names[1]; b,c=[ld(p+k+'.npy.bz2') for k in ('box','coord')]; B=b[0].reshape(3,3).diagonal(); r=c[0].reshape(-1,3,3); O=r[:,0]
    for m in ((3,1,1),(1,3,1),(1,1,3),(2,1,1),(1,1,2),(1,1,6),(3,3,3)):
        s=B/np.array(m)*(np.array(m)>1); q=O+s; d=(q[:,None]-O[None]); d-=B*np.round(d/B); print(kind,m,'moved by one cell, the farthest oxygen stands %.5f A off'%np.sqrt((d**2).sum(-1)).min(1).max())
    d=r[:,1:]-r[:,:1]; print('longest arm in the file',np.sqrt((d**2).sum(-1)).max(), 'needs unwrapping' if np.sqrt((d**2).sum(-1)).max()>2 else 'whole waters'); a=np.sqrt(((d-B*np.round(d/B))**2).sum(-1)); print('arms mean %.4f sd %.4f'%(a.mean(),a.std()))
