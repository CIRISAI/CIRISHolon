# the arms' level on a liquid whose volume moves, beside the law's three words by its line: first-order shift of ln V, and the slope along the frames
import json,os,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/moving/'; J=json.load(open(D+'numbers.json')); KJ,N=J['KJ'],J['N']; KB=0.0083144626; rng=np.random.default_rng(3); LINE=(0.8621,1.3256,1.4992); al=[]
for T in (278,298,318,368):
    f=D+f'lev_{T}.jsonl'
    if not os.path.exists(f): continue
    R=[json.loads(l) for l in open(f) if l.strip().endswith('}')]
    if len(R)<100: continue
    fr=json.load(open(D+f'f_{T}.json'))['frames']; n=256; V={x['q']:np.log(x['V']) for x in fr}; q=np.array([r['q'] for r in R]); w=np.array([r['words'] for r in R])*KJ; lev=np.array([r['level'] for r in R])*KJ
    on=lambda o:KJ*N[o]+w@np.array(N[o+1:o+4]); want=lev+on(8)+on(12)+on(16); law=w@np.array(LINE); rows={'level':lev,'wanted':want,'the law\'s words':law,'wanted less the law':want-law,'level less old line':lev-(KJ*N[0]+w@np.array(N[1:4])),'pairs':w[:,0],'both':w[:,1],'own':w[:,2]}
    ids=[k for k in V if (q==k).any()]; v=np.array([V[k] for k in ids]); v0=np.mean([V[k] for k in V]); be=1/(KB*T); B=[rng.integers(0,len(ids),len(ids)) for _ in range(400)]; print(T,'K,',len(ids),'frames,',len(R),'waters, sd ln V %.4f'%v.std()); row=[]
    for nm,x in rows.items():
        e=np.array([x[q==k].mean() for k in ids])*n; g=lambda k:-be*np.mean((v[k]-v[k].mean())*(e[k]-e[k].mean())); a=g(np.arange(len(ids))); s=np.std([g(k) for k in B]); print('   %-22s mean %+.3f +- %.3f kJ/mol, sd of a water %.3f, slope along the frames %+.2f, shift of ln V %+.4f +- %.4f'%(nm,x.mean(),x.std()/len(x)**.5,x.std(),np.polyfit(v,e/n,1)[0],a,s)); row.append((a,s))
    al.append(row)
al=np.array(al)
for j,nm in enumerate(rows): w=1/al[:,j,1]**2; print('ALL %-22s %+.4f +- %.4f'%(nm,(al[:,j,0]*w).sum()/w.sum(),w.sum()**-0.5))
