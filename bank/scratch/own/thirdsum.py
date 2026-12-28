# the misses of the law's own thirds on the fresh triples, by shells of the middle side, and through the draws' chances as a sum a molecule and its slope in ln V: python thirdsum.py thirds_X.json
import sys,json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; t={r[0]:r[1:] for r in json.load(open(sys.argv[1]))}; ix=json.load(open(D+'index.json')); new={r['i']:r for r in json.load(open(D+'new.json'))}
draws={d['i']:d for f in ('draw_ice','draw_liq') for d in json.load(open(D+f+'.json'))}; at={(a,b):i for i,(a,b) in enumerate(ix)}
O=lambda x:np.array(x).reshape(3,3,3)[:,0]*0.529177210903
def mid(x): o=O(x); s=sorted(np.linalg.norm(o[a]-o[b]) for a,b in((0,1),(0,2),(1,2))); return s
E=[2.9,3.2,3.6,4.0,4.6,5.6,99]
rows=[(i,new[i]['x']) for i in new]; ms=np.array([t[i][0]-t[i][1] for i,_ in rows]); md=np.array([mid(x) for _,x in rows]); lo=0
print('fresh rows: rms, mean of solved less law, kJ/mol, by the middle side')
for h in E:
    k=(md[:,1]>=lo)&(md[:,1]<h); print('  to %5.1f A %4d rows  rms %.4f  mean %+.4f +- %.4f  (solves rms %.3f)'%(h,k.sum(),(ms[k]**2).mean()**.5,ms[k].mean(),ms[k].std()/max(1,k.sum())**.5,np.array([t[i][0] for i,_ in rows])[k].std())); lo=h
for name,base in (('ice 240 K',0),('liquid 300 K',1000)):
    d=[draws[i] for i in sorted(draws) if base<=i<base+1000]; v=np.array([[(t[at[(x['i'],s)]][0]-t[at[(x['i'],s)]][1])/x['chance'] for s in (0,1)] for x in d]); w=np.array([[t[at[(x['i'],s)]][0]/x['chance'] for s in (0,1)] for x in d]); l=np.array([[t[at[(x['i'],s)]][1]/x['chance'] for s in (0,1)] for x in d])
    sem=lambda a:a.std(ddof=1)/len(a)**.5; q=lambda u:(u.mean(1).mean(),sem(u.mean(1)),((u[:,1]-u[:,0])/0.09).mean(),sem((u[:,1]-u[:,0])/0.09))
    print('%s, %d draws: third a molecule solved %.2f+-%.2f | %.1f+-%.1f; solved less law %.4f +- %.4f | slope in ln V %.3f +- %.3f'%(name,len(d),*q(w),*q(v)))
    c=np.array([x['chance'] for x in d]); big=np.argsort(-np.abs(v.mean(1)))[:5]; print('     largest shares:',[(d[b]['i'],round(v[b].mean()/len(d),3),round(float(c[b]),4),np.round(mid(new[at[(d[b]['i'],0)]]['x']),2).tolist()) for b in big])
