# the whole crowds read as differences from a form whose whole sum is known: per middle water, and a quarter of it as a molecule's share: python best.py
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/'; z=np.load(D+'models_0.npz'); at={int(i):k for k,i in enumerate(z['i'])}; V=z['v']; nm=['two rounds, crowd strength','end, crowd strength','three atoms, crowd strength','two rounds, law strength','end, law strength','three atoms, law strength']; L={r['i']:r['name'] for r in json.load(open(D+'list17.json'))}
e=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1); S={}
for f in glob.glob(D+'got/whole17_*.jsonl'):
    for l in open(f): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
for n in('ice240','liq300'):
    al=[k for i,k in at.items() if L[i]==n]; m={j:e(V[al][:,:,j]) for j in range(6)}; print(n,len(al),'crowds, the forms whole: '+'; '.join('%s %+.3f +- %.3f | %+.2f +- %.2f'%(nm[j],m[j][:,0].mean(),m[j][:,0].std()/len(al)**.5,m[j][:,1].mean(),m[j][:,1].std()/len(al)**.5) for j in range(6)))
    d=m[5]-m[3]; print('   three atoms less two rounds, law strength: %+.3f +- %.3f | %+.2f +- %.2f ; a quarter %+.3f | %+.3f'%(d[:,0].mean(),d[:,0].std()/len(al)**.5,d[:,1].mean(),d[:,1].std()/len(al)**.5,d[:,0].mean()/4,d[:,1].mean()/4))
    ok=[i for i in S if L[i]==n and len(S[i])==2]
    if len(ok)<2: continue
    y=e(np.array([[S[i][-0.03],S[i][0.03]] for i in ok])); k=len(ok); print('  ',k,'solved: %+.3f | %+.2f'%tuple(y.mean(0)))
    for j in range(6):
        w=e(V[[at[i] for i in ok]][:,:,j]); d=y-w; s=d.std(0,ddof=1)/k**.5; b=d.mean(0)+m[j].mean(0); print('     less %-28s %+.3f +- %.3f | %+.2f +- %.2f ; the whole so %+.3f | %+.2f'%(nm[j],d[:,0].mean(),s[0],d[:,1].mean(),s[1],b[0],b[1]))
