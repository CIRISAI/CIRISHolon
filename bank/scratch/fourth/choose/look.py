import numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack/'
q=np.load(P+'fours.npz'); print({k:(q[k].shape,q[k].dtype) for k in q.files})
for k in ('drawn','star','path'):
    for n in np.unique(q['name']): s=(q['kind']==k)&(q['name']==n); print(k,n,s.sum(),'second',np.isfinite(q['second'][s]).all(1).sum(), 'chance',np.isfinite(q['chance'][s]).sum(), 'size',np.sqrt((q['four'][s]**2).mean()) if s.sum() else None)
z=np.load(P+'crowds.npz'); print({k:(z[k].shape,z[k].dtype) for k in z.files})
for n in (5,9,17):
    for ph in ('liq300','liq260','ice240'): s=z[f'name{n}']==ph; print(n,ph,s.sum(),'second',np.isfinite(z[f'past2_{n}'][s]).all(1).sum(),'all',(z[f'all_name{n}']==ph).sum())
    print(np.unique(z[f'all_name{n}'],return_counts=True), z[f'i{n}'][:20])
