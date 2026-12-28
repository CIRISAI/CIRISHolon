# what stands past second order on fresh triples of whole slabs, less the law's far third: a sum a molecule and its slope in ln V by the draws' chances, and by shells
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'
def solved():
    out={}
    for f in sorted(glob.glob(D+'got/past_*.jsonl')):
        for l in open(f):
            try: r=json.loads(l)
            except Exception: continue
            if r['why']==0: out[r['id']]=r['said']
    return out
def draws(): return {n:json.load(open(D+f'past_{n}.json')) for n in ('ice','liq')}
def far(): return {p['id']:c['far'] for p,c in zip(json.load(open(D+'list.json')),json.load(open(D+'list_cols.json')))}
def tell(name,v,w):   # v: values at the two volumes, less volume first
    m=v.mean(1); g=(v[:,1]-v[:,0])/0.09; n=len(v); return '%s %3d draws: %+.3f +- %.3f kJ/mol a molecule, slope %+.2f +- %.2f'%(name,n,m.mean(),m.std(ddof=1)/n**.5,g.mean(),g.std(ddof=1)/n**.5)
if __name__=='__main__':
    s=solved(); f=far(); print(len(s),'solves')
    for n,L in draws().items():
        d=[x for x in L if x.get('none') or (f"{x['i']}:m" in s and f"{x['i']}:p" in s)]
        if len(d)<5: continue
        val=lambda x,k:0.0 if x.get('none') else k(f"{x['i']}:m" if 0 else x)
        def two(x,g): return [0.0,0.0] if x.get('none') else [g(f"{x['i']}:{q}")/x['chance'] for q in 'mp']
        p=lambda i:s[i][3]-s[i][1]
        print(tell(n+' solved past second order',np.array([two(x,p) for x in d]),0)); print(tell(n+' the law\'s far third   ',np.array([two(x,lambda i:f[i]) for x in d]),0)); print(tell(n+' solved less the law    ',np.array([two(x,lambda i:p(i)-f[i]) for x in d]),0))
        e=[(sorted(x['sides'])[1],sorted(x['sides'])[2],p(f"{x['i']}:{q}")-f[f"{x['i']}:{q}"],1/x['chance']) for x in d if not x.get('none') for q in 'mp']; e=np.array(e)
        for a,b in ((2.4,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.2),(4.2,5.0),(5.0,5.7)):
            k=(e[:,0]>=a)&(e[:,0]<b)
            if k.sum()>1: print('    middle side %.1f-%.1f %4d solves: less %+.4f +- %.4f rms %.4f; its share of the sum %+.3f'%(a,b,k.sum(),e[k,2].mean(),e[k,2].std()/k.sum()**.5*2**.5,(e[k,2]**2).mean()**.5,(e[k,2]*e[k,3]).sum()/2/len(d)))
