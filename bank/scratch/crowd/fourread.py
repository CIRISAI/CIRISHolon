# the solved fours and their triples beside the law's answer
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
L=[json.loads(l) for f in sorted(glob.glob(D+'fourab_*.jsonl')) for l in open(f)]; L.sort(key=lambda a:(a['vol'],a['i']))
rev=lambda w:''.join('<' if c=='>' else '>' for c in w[::-1])
def cls(r): 
    if r['kind']=='star': return 'star gives %d'%r['ways'].count('>')
    w=r['ways']; return min(w,rev(w),key=lambda s:(s[1]!='>',s))
g={}
for r in L: g.setdefault((r['vol'],cls(r)),[]).append(r)
for k in sorted(g): 
    F=np.array([[*r['four'],r['law'],r['whole']] for r in g[k]]); print(k,len(F),'mean field %.3f second order %.3f law %.3f | scatter %.3f'%(F[:,0].mean(),F[:,1].mean(),F[:,2].mean(),F[:,1].std(ddof=1) if len(F)>1 else 0),np.round(F[:,1],2))
T=np.array([t for r in L if r['vol']==1.0 for t in r['three']]); big=np.abs(T[:,1])>0.3
print('triples',len(T),'slope of solved on the law, mean field %.2f second order %.2f; rms solved %.3f law %.3f left %.3f'%((T[:,0]@T[:,2])/(T[:,2]@T[:,2]),(T[:,1]@T[:,2])/(T[:,2]@T[:,2]),(T[:,1]**2).mean()**.5,(T[:,2]**2).mean()**.5,((T[:,1]-T[:,2])**2).mean()**.5))
print(np.round(T[big][:24],2).tolist())
