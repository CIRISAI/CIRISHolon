# the far part of each air law: the orientation's mean of the pull at 8 to 14 angstrom as C6 and C8, hartree bohr^6, and the wells by arrangement
import sys,numpy as np
sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'); import gas as G
B0=0.529177210903; H=2625.4996
for k in ('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'):
    L=G.Law(k); T,W,la,lb=G.turned(L); r=np.array([7.0,8.0,9.0,10.0,12.0,14.0]); PA,PB=G.lay(la,T[:,0],0*T[:,0]),G.lay(lb,T[:,1],T[:,2]); u=(W[:,None]*L.u(PA,PB,r)).sum(0)/W.sum(); x=-u/H*(r/B0)**6
    A=np.stack([np.ones(6),(B0/r)**2,(B0/r)**4],1); c=np.linalg.lstsq(A,x,rcond=None)[0]; rr=np.linspace(2.8,7,421); m=(W[:,None]*L.u(PA,PB,rr)).sum(0)/W.sum(); i=m.argmin(); s=rr[np.where(m<0)[0][0]]
    print('%-6s C6 %.1f C8 %.0f ; the mean pull over turns: least %.4f kJ/mol (%.1f K) at %.2f A, crosses nothing at %.2f A ; r^6 u at 7, 8, 10 A %.1f %.1f %.1f'%(k,c[0],c[1],m[i],m[i]/0.0083144626,rr[i],s,x[0],x[1],x[3]))
