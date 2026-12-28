# how the kernel's own stretches, bend and answer move with the volume, places held still, off machine 6's lines
import json,glob,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/arms/runs/'
for name in ('ice240','liq300'):
    L=[json.loads(l) for g in sorted(glob.glob(A+name+'_*of*.jsonl')) for l in open(g)]
    D={}
    for l in L: D[(l['frame'],l['w'],round(l['ln'],4))]=l
    K=[k[:2] for k in D if k[2]==0 and (k[0],k[1],0.015) in D and (k[0],k[1],-0.015) in D]
    print(name,len(K),'molecules; fields',[k for k in L[0] if k not in('P','O','means')])
    for f in ('bend','low','high','bend0','low0','high0','whole343','whole','pairs','both','own','past','built'):
        a=np.array([[D[(*k,x)][f] for x in (-0.015,0.0,0.015)] for k in K]); s=(a[:,2]-a[:,0])/0.03/3
        fr=np.array([k[0] for k in K]); m=np.array([s[fr==q].mean() for q in np.unique(fr)]); v=np.array([a[fr==q,1].mean() for q in np.unique(fr)])
        print(f'  {f:9s} at rest {v.mean():9.3f} ± {v.std(ddof=1)/len(v)**.5:.3f}   slope in ln V {m.mean():9.3f} ± {m.std(ddof=1)/len(m)**.5:.3f}')
