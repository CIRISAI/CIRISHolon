# the wall of the law of two O2 alike: how high it stands over all turns, and where it falls again inside, for the far-held law and the mid one
import sys,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); sys.argv=['x']; import gas
r=np.linspace(1.6,6,441)
for n,F in (('mid',A),('far',A+'ends/far/')):
    gas.A=F; law=gas.Law('O2 O2'); T,W,la,lb=gas.turned(law,10,8); PA,PB=gas.lay(la,T[:,0],0*T[:,0]),gas.lay(lb,T[:,1],T[:,2]); u=law.u(PA,PB,r); far=r>2.6; top=np.array([v[:].max() for v in u]); at=r[u.argmax(1)]
    # height of the wall met from outside: going in from 4 A the first maximum
    h=[]
    for v in u:
        k=np.searchsorted(r,4.0)
        while k>0 and v[k-1]>=v[k]-1e-9 or v[k]<0 and k>0: k-=1
        h.append((v[k],r[k]))
    h=np.array(h); o=h[:,0].argsort()[:6]; print(n,'the lowest walls met from outside, kJ/mol at A (cos turn a, b, angle):',' ; '.join('%.1f at %.2f (%.2f %.2f %.2f)'%(h[i,0],h[i,1],np.cos(T[i,0]),np.cos(T[i,1]),T[i,2]) for i in o)); print('   under 100 kJ/mol:',(h[:,0]<100).sum(),'of',len(h),'turns; least u anywhere %.1f at %.2f A'%(u.min(),r[np.unravel_index(u.argmin(),u.shape)[1]]))
    print('   the law\'s numbers: rates',list(law.E),'powers',list(law.R),' largest exponential %.0f, largest power term %.1f'%(max(abs(c).max() for c in law.E.values()),max(abs(c).max() for c in law.R.values())))
