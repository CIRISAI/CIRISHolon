# whole laws beside each other on the 32 slabs: crowd10.py LAW ... ; a name with a slash is ten/ or the older readings (old/law9b)
import sys,json,numpy as np
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'
def h(p,l): f=Q+(f'hear_frames_{p}_{l[4:]}.jsonl' if l.startswith('old/') else f'ten/hear_{p}_{l}.jsonl'); return {d['frame']:np.array([d['e'],d['slope']]) for d in map(json.loads,open(f))}
b=sys.argv[1]
for l in sys.argv[2:]:
    for p in ('ice240q','liq300q'): x,y=h(p,l),h(p,b); d=np.array([x[k]-y[k] for k in x if k in y]); print('%-8s less %-10s %s %d slabs: %+.4f +- %.4f | %+.3f +- %.3f'%(l,b,p,len(d),d[:,0].mean(),d[:,0].std(ddof=1)/len(d)**.5,d[:,1].mean(),d[:,1].std(ddof=1)/len(d)**.5))
