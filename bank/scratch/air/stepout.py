# the outer near places of each kind: the step past second order as laid in the mid laws over the step with functions between, by distance; and the weight of the end
import sys,numpy as np
sys.argv=['x']; A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import air6_mid as M
for k in ('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'):
    e,t,w,old=M.energies5(k); st=M.steps(k,t); r=np.array([p['r'] for p in t['P']])*0.529177; g=np.array([p['gap'] for p in t['P']]); m=t['mid']; o=[]
    for a,b in ((3.4,3.8),(3.8,4.3),(4.3,5),(5,6),(6,7),(7,8),(8,10)):
        q=(r>=a)&(r<b)&(np.abs(m)>1e-4)
        if q.any(): o.append('%.1f-%.1f: %d, %.3f'%(a,b,q.sum(),(st[q]@m[q])/(m[q]@m[q])))
    print(k,'weight',np.round(np.mean(w),3),'; reach %.1f A;'%r.max(),' ; '.join(o),'; plain solved at r>6:',int((~np.isnan(t['plain'])&(r>6)).sum()))
