# the sizes of the law's parts of three waters on whole slabs, a molecule and by slope in ln V, by the 4,800 draws' chances
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; C={p['id']:c for p,c in zip(json.load(open(D+'second/second.json')),json.load(open(D+'second_cols.json')))}
for n in ('ice','liq'):
    L=json.load(open(D+f'second_{n}.json'))
    for k in ('bend','near','wide','far'):
        e=np.array([[0.0,0.0] if x.get('none') else [C[f"{x['i']}:{q}"][k]/x['chance'] for q in 'mp'] for x in L]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; q=len(L)**.5; print('%s %-5s %+.3f +- %.3f, slope %+.2f +- %.2f'%(n,k,m.mean(),m.std()/q,g.mean(),g.std()/q))
