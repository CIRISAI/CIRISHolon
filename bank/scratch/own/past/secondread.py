# the basic thirds (second order, aug-cc-pVDZ) at fresh triples of whole slabs, less the law's own (its field's answer and its near third by plain3.wasm): a sum a molecule and its slope by the draws' chances, by shells
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; s={}
for f in glob.glob(D+'got/second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if r['why']==0: s[r['id']]=r['said'][0]
law={p['id']:c['bend']+c['near'] for p,c in zip(json.load(open(D+'second/second.json')),json.load(open(D+'second_cols.json')))}
print(len(s),'solves')
for n in ('ice','liq'):
    L=json.load(open(D+f'second_{n}.json')); top=max((x['i'] for x in L if f"{x['i']}:p" in s),default=0); d=[x for x in L if (x.get('none') and x['i']<top) or (f"{x['i']}:m" in s and f"{x['i']}:p" in s)]
    if len(d)<5: continue
    e=np.array([[0.0,0.0] if x.get('none') else [(s[f"{x['i']}:{q}"]-law[f"{x['i']}:{q}"])/x['chance'] for q in 'mp'] for x in d]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; q=len(d)**.5
    print('%s %d draws: solved less the law %+.3f +- %.3f kJ/mol a molecule, slope %+.2f +- %.2f'%(n,len(d),m.mean(),m.std(ddof=1)/q,g.mean(),g.std(ddof=1)/q))
    t=np.array([(sorted(x['sides'])[1],sorted(x['sides'])[2],s[f"{x['i']}:{k}"]-law[f"{x['i']}:{k}"],1/x['chance'],-1 if k=='m' else 1) for x in d if not x.get('none') for k in 'mp'])
    for a,b in ((2.4,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,7.1)):
        k=(t[:,0]>=a)&(t[:,0]<b)
        if k.sum()>1: print('    middle side %.1f-%.1f %5d solves: less %+.4f +- %.4f rms %.4f; its share of the sum %+.3f, of the slope %+.2f'%(a,b,k.sum(),t[k,2].mean(),t[k,2].std()/k.sum()**.5*2**.5,(t[k,2]**2).mean()**.5,(t[k,2]*t[k,3]).sum()/2/len(d),(t[k,2]*t[k,3]*t[k,4]).sum()/0.09/len(d)))
