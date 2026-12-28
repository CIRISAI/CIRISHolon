import json,hashlib,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; K='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/water_runs/own/'
a,b=[json.load(open(D+f'draw_{k}.json')) for k in ('ice','liq')]; L=[x for p in zip(a,b) for x in p]; print(len(a),len(b),len(L)); Z=[0.0]*6
def d(x): x=np.array(x).reshape(3,3,3); return sorted(np.linalg.norm(x[i,0]-x[j,0])*0.529177 for i,j in ((0,1),(0,2),(1,2)))
for n,Q in (('ice',a),('liq',b)):
    s=np.array([d(q['x'][0]) for q in Q]); t=np.array([d(q['x'][1]) for q in Q]); print(n,'stretch of sides',(t/s).mean(0).round(4),'middle side: under 3.2 %d, 3.2-4 %d, 4-5 %d, 5-7 %d, past 7 %d; longest to %.1f'%((s[:,1]<3.2).sum(),((s[:,1]>=3.2)&(s[:,1]<4)).sum(),((s[:,1]>=4)&(s[:,1]<5)).sum(),((s[:,1]>=5)&(s[:,1]<7)).sum(),(s[:,1]>=7).sum(),s[:,2].max()),'chance',np.percentile([q['chance'] for q in Q],[1,25,50,75,99]).round(6),'waters out of reach',sum(o is None for q in Q for v in q['own6'] for o in v),'of',6*len(Q))
    e=np.array([sum(np.dot(q['D'][v][i],q['own6'][v][i] or Z)*2625.5 for i in range(3))/q['chance'] for q in Q for v in (0,1)]).reshape(-1,2); print('   own part of the level by the draw: mean %.3f +- %.3f, slope %.2f +- %.2f'%(e.mean(),e.mean(1).std()/len(e)**.5,((e[:,1]-e[:,0])/0.09).mean(),((e[:,1]-e[:,0])/0.09).std()/len(e)**.5))
P=[]; I=[]; B=28
for g in range(0,len(L),B):
    for v in (0,1):
        for q in L[g:g+B]: P.append(q['x'][v]); I.append([q['i'],v])
json.dump(dict(what='triples drawn from quivering frames of law 7\'s ice at 240 K and its liquid at 300 K by what their own pull does to the arms\' level, each at two volumes, for run4r.mjs triples; bohr, O H H a water',thirds=P),open(K+'places.json','w'),separators=(',',':')); json.dump(I,open(D+'index.json','w')); s=open(K+'places.json','rb').read(); print(len(P),'places',len(s),'bytes',hashlib.sha256(s).hexdigest())
