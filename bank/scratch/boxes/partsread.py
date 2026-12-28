# first-order shift of the published liquid's ln V by each part law, and by any sum of them: partsread.py
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/runs/'; KB=0.0083144626; names=['partP','partB','partO','partI','partL','law7','crowd1']
LINE={'law 7 by its parts':None,'crowd1':[0.5747,1.5876,1.4266,0,0],'S4s line':[0.5395,1.6222,1.5394,0,0],'S4s line, inner, lag':[0.5395,1.6222,1.5394,1,1]}
rng=np.random.default_rng(4); tot={}
for T,tr in ((278,266),(298,309),(318,357),(368,406)):
    try: R=[json.loads(l) for l in open(D+f'parts_{T}.jsonl')]
    except FileNotFoundError: continue
    n=R[0]['n']; V=np.log([r['V'] for r in R]); E=np.array([r['dE'] for r in R]); be=1/(KB*T); f=lambda x,k:-be*np.mean((V[k]-V[k].mean())*(x[k]-x[k].mean())); al=np.arange(len(R)); B=[rng.integers(0,len(R),len(R)) for _ in range(300)]
    print(T,'K,',len(R),'frames, sd ln V %.4f'%V.std()); 
    for q,nm in enumerate(names): x=E[:,q]; b=[f(x,k) for k in B]; print('   %-8s mean %.4f kJ/mol; slope along the frames %.3f; shift of ln V %.4f +- %.4f'%(nm,x.mean()/n,np.polyfit(V,x/n,1)[0],f(x,al),np.std(b)))
    for nm,c in LINE.items():
        if c is None: continue
        x=E[:,:5]@np.array(c); d=x-E[:,6]; b=[f(d,k) for k in B]; b7=[f(x-E[:,5],k) for k in B]; print('   %-24s less crowd1: %.4f +- %.4f; less law 7: %.4f +- %.4f'%(nm,f(d,al),np.std(b),f(x-E[:,5],al),np.std(b7))); tot.setdefault(nm,[]).append((f(d,al),np.std(b)))
for nm,v in tot.items(): v=np.array(v); w=1/v[:,1]**2; print('ALL %-24s less crowd1, shift of ln V %.4f +- %.4f'%(nm,(v[:,0]*w).sum()/w.sum(),w.sum()**-0.5))
