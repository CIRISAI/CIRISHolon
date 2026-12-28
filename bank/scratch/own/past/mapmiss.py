# what the law's map of the triples misses of the direct words, on the 4,800 fresh draws: a molecule and in slope
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; P=json.load(open(D+'second/second.json')); pos={p['id']:i for i,p in enumerate(P)}; A=np.fromfile(D+'second.f32',dtype=np.float32).reshape(-1,748).astype(float); N=json.load(open(D+'numbers.json')); C={k:np.array(v['C']) for k,v in N.items()}; W=np.array(json.load(open(D+'second_words.json')))[:,1:]
def tell(v,n,w=None):
    L=json.load(open(D+f'second_{n}.json')); e=np.array([[0,0] if d.get('none') else [v[pos[f"{d['i']}:{q}"]]/d['chance'] for q in 'mp'] for d in L]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; k=len(L)**.5; return '%+.3f +- %.3f | %+.2f +- %.2f'%(m.mean(),m.std()/k,g.mean(),g.std()/k)
if __name__=='__main__':
    near={k:A@c for k,c in C.items()}; r=near['rigid']
    for n in('ice','liq'):
        print(n,'both: direct',tell(W[:,0],n),'; map',tell(near['partB9']-r,n),'; map less direct',tell(near['partB9']-r-W[:,0],n)); print(n,'own : direct',tell(W[:,1],n),'; map',tell(near['partO9']-r,n),'; map less direct',tell(near['partO9']-r-W[:,1],n))
        d=1.2837*W[:,0]+1.5001*W[:,1]+W[:,2]; print(n,'law9b\'s words: direct',tell(d,n),'; map less direct',tell(near['law9b']-r-d,n)); print(n,'the wider space\'s part',tell(r-near['plain3'],n))
