# how the part past second order less the law's far third spreads by the middle and the longest side (the 274 old solves), to set the chances of fresh draws
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; R=json.load(open(D+'deeprows.json')); print(len(R), {k:(type(v).__name__) for k,v in R[0].items()})
R=[r for r in R if r.get('deep') is not None]; print(len(R)); s=np.sort(np.array([r['sides'] for r in R]),1); d=np.array([r['deep'] for r in R]); far=np.array([r['far'] for r in R]); q=d-far
print('units: sides',s[:2],'deep',d[:3],'far',far[:3])
for a,b in ((2.4,2.7),(2.7,2.9),(2.9,3.1),(3.1,3.3),(3.3,3.6),(3.6,4.0),(4.0,4.5),(4.5,5.5),(5.5,9)):
    k=(s[:,1]>=a)&(s[:,1]<b)
    if k.sum()>1: print('middle %.1f-%.1f %3d rows: solved %+.4f far %+.4f, less %+.4f rms %.4f; longest %s'%(a,b,k.sum(),d[k].mean(),far[k].mean(),q[k].mean(),(q[k]**2).mean()**.5,' '.join('%.1f:%.4f(%d)'%(u,(q[k&(s[:,2]>=u)&(s[:,2]<v)]**2).mean()**.5,(k&(s[:,2]>=u)&(s[:,2]<v)).sum()) for u,v in ((2.4,3.4),(3.4,4),(4,4.5),(4.5,5),(5,5.6),(5.6,9)) if (k&(s[:,2]>=u)&(s[:,2]<v)).sum()>0)))
