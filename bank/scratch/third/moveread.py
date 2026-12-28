# first-order shift of ln V when the parts past triples change: from the law's two rounds to its end, and to the three atoms' answer
import json,sys,os,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/move/'; KB=0.0083144626; rng=np.random.default_rng(5); al=[]; tag=sys.argv[1] if len(sys.argv)>1 else 'm'
for T in (278,298,318,368):
    f=D+f'{tag}_{T}.jsonl'
    if not os.path.exists(f): continue
    R=[json.loads(l) for l in open(f) if l.strip().endswith('}')]
    if len(R)<8: continue
    n=R[0]['n']; V=np.log([r['V'] for r in R]); P=np.array([r['past'] for r in R]); be=1/(KB*T); B=[rng.integers(0,len(R),len(R)) for _ in range(400)]; f=lambda x,k:-be*np.mean((V[k]-V[k].mean())*(x[k]-x[k].mean())); s='%d K, %d frames:'%(T,len(R)); row=[]
    for nm,x in (('the end',P[:,1]-P[:,0]),('three atoms',P[:,2]-P[:,0]),('the two rounds themselves',P[:,0])):
        e=np.std([f(x,k) for k in B]); a=f(x,np.arange(len(R))); s+=' %s %+.4f kJ/mol, slope %+.2f, shift of ln V %+.4f +- %.4f;'%(nm,x.mean()/n,np.polyfit(V,x/n,1)[0],a,e); row.append((a,e))
    al.append(row); print(s)
al=np.array(al)
for j,nm in enumerate(('the end','three atoms','the two rounds themselves')): w=1/al[:,j,1]**2; print('ALL',nm,'%+.4f +- %.4f'%((al[:,j,0]*w).sum()/w.sum(),w.sum()**-0.5))
