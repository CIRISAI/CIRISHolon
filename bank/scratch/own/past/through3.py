# what the laid form says a molecule of ice and of the liquid, by both sets of draws, and what it leaves on the fresh solves (left out by groups), by their chances
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through.py').read().split("\nif __name__")[0])
exec(open(D+'mapmiss.py').read().split("\nif __name__")[0].split("\n",3)[-1] if False else "")
def drawsum(v,n):   # v: a value a place of second.json
    L=json.load(open(D+f'second_{n}.json')); return np.array([[0,0] if d.get('none') else [v[SP[f"{d['i']}:{q}"]]/d['chance'] for q in 'mp'] for d in L])
def pastsum(v,n):   # v: a value a place of list.json
    L=json.load(open(D+f'past_{n}.json')); return np.array([[0,0] if d.get('none') else [v[LP[f"{d['i']}:{q}"]]/d['chance'] for q in 'mp'] for d in L])
def mg(e): m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; k=len(e)**.5; return np.array([m.mean(),m.std()/k,g.mean(),g.std()/k])
def both(b,n): a=mg(drawsum(SA@b,n)); c=mg(pastsum(LA@b,n)); w=lambda i: ((a[i]/a[i+1]**2+c[i]/c[i+1]**2)/(1/a[i+1]**2+1/c[i+1]**2),(1/(1/a[i+1]**2+1/c[i+1]**2))**.5); return a,c,w(0)+w(2)
SA=np.fromfile(D+'second.f32',dtype=np.float32).reshape(-1,748).astype(float); LA=np.fromfile(D+'list.f32',dtype=np.float32).reshape(-1,748).astype(float)
SP={p['id']:i for i,p in enumerate(json.load(open(D+'second/second.json')))}; LP={p['id']:i for i,p in enumerate(json.load(open(D+'list.json')))}
def left(r,n):  # r: residual a row; the fresh draws with both twins in
    got={}
    for i,q in enumerate(R):
        if q['from']==n: got.setdefault(q['i'],{})[q['s']]=r[i]/q['chance']
    e=np.array([[v[k] for k in sorted(v)] for v in got.values() if len(v)==2]); return mg(e),len(e)
if __name__=='__main__':
    print(R[-1].keys(),{k:R[-1][k] for k in R[-1] if k not in('x',)})
    F=NS['Form'](T,y,U8,1.0,0.08,0.002); v=lay(F); CF=former(1e-3); b=back(CF,v); Q=white(1.0); b2,_=fit(np.arange(n),Q,30,20.0); np.save(D+'b_through.npy',b)
    nf=10; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]; p=np.full(n,np.nan); p2=np.full(n,np.nan)
    for q in range(nf): te=f==q; FF=NS['Form'](T.take(~te),y[~te],U8,1.0,0.08,0.002); p[te]=A[te]@back(CF,lay(FF)); bb,_=fit(np.where(~te)[0],Q,30,20.0); p2[te]=A[te]@bb
    print('left out: laid form rms %.4f columns %.4f'%(((y-p)**2).mean()**.5,((y-p2)**2).mean()**.5))
    for name,bb,pp in(('laid',b,p),('columns',b2,p2)):
        for k in('ice','liq'):
            a,c,w=both(bb,k); e,m=left(y-pp,k); print('%-8s %s: 4,800 draws %+.3f +- %.3f | %+.2f +- %.2f ; 480 draws %+.3f +- %.3f | %+.2f +- %.2f ; together %+.3f +- %.3f | %+.2f +- %.2f ; left on %d fresh draws %+.3f +- %.3f | %+.2f +- %.2f'%((name,k)+tuple(a)+tuple(c)+tuple(w)+(m,)+tuple(e)))
