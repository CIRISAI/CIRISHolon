# the neighbours' own spread, by direct solves: the mean over (+-s, +-s) of each neighbour's arms, less the value at the mean arms
import json,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/s4s/'; KJ=2625.499639479163; H=0.2265398977419864; sg=0.131
base={}
for f in glob.glob(S+'got/solve_*.jsonl')+glob.glob(S+'try*/solve_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if not r['why'] and len(r['set'])==1: base[(r['p'],r['set'][0])]=np.array([e[1] for e in r['e']])*KJ
def sc(e): return np.array([(e[2]-e[1])/(2*H),(e[4]-e[3])/(2*H),(e[1]+e[2]-2*e[0])/H**2,(e[3]+e[4]-2*e[0])/H**2])
sp={}
for f in glob.glob(S+'spr/pairs_*.jsonl'):
    for l in open(f): r=json.loads(l); sp.setdefault((r['p'],r['set'][0]),[]).append(np.array(r['e'])*KJ)
P=json.load(open(S+'places.json'))['places']; tot={}
for k in sorted(sp):
    if len(sp[k])<4 or k not in base: continue
    b=base[k]; r,l=sc(b[:5]),sc(b[5:]); m=sc(np.mean(sp[k],0)); D=l-r; X=m-l; d=np.mean(P[k[0]]['arms'][k[1]][:2]); f=np.r_[D[2:]*sg**2/(2*d)]
    t=tot.setdefault(k[0],[0,0,0]); t[0]=t[0]+D; t[1]=t[1]+X; t[2]=t[2]+f
    if abs(X[:2]).max()>0.02: print(k,'added',D.round(3),'| by the spread',X.round(3),'| the formula',f.round(3))
for p,t in tot.items(): print('place',p,'pairs: added',t[0].round(3),'| by the spread',t[1].round(3),'| the formula',t[2].round(3))
print(len(base),'pairs of the base,',len(sp),'spread')
