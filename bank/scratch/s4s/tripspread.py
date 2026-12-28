# the neighbours' own spread in the triples: the mean over eight sign patterns of the two neighbours' four arms, less the base
import json,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/s4s/'; KJ=2625.499639479163; H=0.2265398977419864; sg=0.131
def sc(e): return np.array([(e[2]-e[1])/(2*H),(e[4]-e[3])/(2*H),(e[1]+e[2]-2*e[0])/H**2,(e[3]+e[4]-2*e[0])/H**2])
L={}
for f in glob.glob(S+'got/solve_*.jsonl')+glob.glob(S+'try*/solve_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if not r['why']: L[(r['p'],tuple(r['set']))]=np.array([e[1] for e in r['e']])*KJ
sp={}
for f in glob.glob(S+'spr/trip_*.jsonl'):
    for l in open(f): r=json.loads(l); sp.setdefault((r['p'],tuple(r['set'])),{})[json.dumps(r['by'])]=np.array(r['e'])*KJ
P=json.load(open(S+'places.json'))['places']
for p in (0,1):
    T=0;X=0;F=0
    for k,v in sorted(sp.items()):
        if k[0]!=p: continue
        b=L[k]; r,l=sc(b[:5]),sc(b[5:]); m=sc(np.mean(list(v.values()),0)); D=l-r; x=m-l
        a=P[p]['arms']; d=np.mean([a[j][:2] for j in k[1]]) if isinstance(a[0],list) else 0.055
        f=D*sg**2/(2*d)
        print(k,len(v),'added',D.round(3),'| by the spread',x.round(3)); T=T+D; X=X+x
    allT=sum(sc(v[5:])-sc(v[:5]) for k,v in L.items() if k[0]==p and len(k[1])==2); n=sum(1 for k in L if k[0]==p and len(k[1])==2)
    print('place',p,'these: added',T.round(3),'| by the spread',X.round(3),'| ratio of slopes',(X[:2].sum()/T[:2].sum()).round(3)); print('   all',n,'triples that stand: added',allT.round(3))
