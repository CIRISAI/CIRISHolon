import json,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/s4s/'; KJ=2625.499639479163; H=0.2265398977419864
def sc(e): return np.array([(e[2]-e[1])/(2*H),(e[4]-e[3])/(2*H),(e[1]+e[2]-2*e[0])/H**2,(e[3]+e[4]-2*e[0])/H**2])
L={}
for f in glob.glob(S+'got/solve_*.jsonl')+glob.glob(S+'try*/solve_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if not r['why']: L[(r['p'],tuple(r['set']))]=np.array([e[1] for e in r['e']])*KJ
for p in (0,1):
    T=[(k[1],sc(v[5:])-sc(v[:5])) for k,v in L.items() if k[0]==p and len(k[1])==2]; T.sort(key=lambda t:-abs(t[1][:2]).sum()); s=sum(t[1] for t in T)
    print('place',p,len(T),'triples stand, sum of added',s.round(3)); c=0
    for t in T[:14]: c=c+t[1]; print(t[0],t[1].round(3),'so far',c.round(3))
