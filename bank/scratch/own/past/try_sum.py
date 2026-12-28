# the learnt form on the older rows alone: folds by whole draws, and its sum a molecule on the drawn triples of whole slabs
import json,sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/pastform.py').read().split("\nif __name__")[0])
R=[r for r in json.load(open(D+'deeprows.json')) if r['deep'] is not None]; dr=np.array([r['draw'] for r in R]); print(len(R),'rows,',len(set(dr.tolist())),'draws;',{k:R[0][k] for k in ('i','draw','meets')}); x,c,y=old(); y=np.array(y); T=X(x,c); u=np.unique(dr,return_inverse=True)[1]; rng=np.random.default_rng(1); f=rng.integers(0,10,u.max()+1)[u]
Z=X([p['x'] for p in json.load(open(D+'past/list.json'))],json.load(open(D+'past/list_cols.json'))); ids=[p['id'] for p in json.load(open(D+'past/list.json'))]; pos={i:n for n,i in enumerate(ids)}
W=X([r['x'] for r in json.load(open(D+'fresh_rows.json'))],json.load(open(D+'fresh_cols.json')))
def tell(v):
    o=[]
    for n in ('ice','liq'):
        L=json.load(open(D+f'past/past_{n}.json')); e=np.array([[0,0] if d.get('none') else [v[pos[f"{d['i']}:{q}"]]/d['chance'] for q in 'mp'] for d in L]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; o.append('%s %+.3f+-%.3f slope %+.2f+-%.2f'%(n,m.mean(),m.std()/len(m)**.5,g.mean(),g.std()/len(g)**.5))
    return ' | '.join(o)
print('the far third itself:',tell(Z.far))
for use,sig,amp,noise in ((NAMES[:3]+NAMES[4:9],0.6,0.08,0.004),(NAMES[:3]+NAMES[4:9],1.0,0.08,0.004),(NAMES[:3]+NAMES[4:9],0.6,0.08,0.01),(['atm'],0.6,0.08,0.004),(['atm'],1.0,0.08,0.004),(['atm'],1.8,0.08,0.004),(NAMES[:3]+NAMES[4:9],1.8,0.08,0.004)):
    p=np.zeros(len(y))
    for k in range(10):
        te=f==k
        if te.any(): p[te]=Form(T.take(~te),y[~te],use,sig,amp,noise)(T.take(te))
    print('%-28s sig %.1f amp %.2f noise %.3f folds of draws %.4f |'%('+'.join(use)[:28],sig,amp,noise,((y-p)**2).mean()**.5),tell(Form(T,y,use,sig,amp,noise)(Z)))
