# the whole crowds that stand beside the three atoms' answer at the crowd's strength and at the law's: whole sets that hold the middle water, kJ/mol | slope in ln V
import json,sys,glob,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; g={}; sys.argv=['x']; exec(open(D+'third/slab3.py').read().split("\ndef go()")[0].replace("ARG=sys.argv[1:]; sys.argv=['x']; ",""),g); CROWD=dict(mu=0.7952,al=(9.167,7.673,8.32)); PAR=np.load(D+'third/sites.npy'); L={r['i']:r for r in json.load(open(D+'whole17/list17.json'))}
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)+e2.shape[1:]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0)
S={}
for f in glob.glob(D+'whole17/got/whole17_*.jsonl'):
    for l in open(f): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
out={}
for i in sorted(S):
    if len(S[i])<2: continue
    P0=np.array(L[i]['P']).reshape(-1,3,3); O=P0[:,:1]; rows=[]
    for ln in (-0.03,0.03):
        P=O*np.exp(ln/3)+(P0-O); a=past(P,lambda q:g['answer'](q,g['LAW'])); b=past(P,lambda q:g['answer'](q,CROWD)); c=past(P,lambda q:g['three'](q,CROWD,PAR)[:,None]); d=past(P,lambda q:g['three'](q,g['LAW'],PAR)[:,None]); rows.append([S[i][ln],b[2],b[5],c[0],a[2],a[5],d[0]])
    r=np.array(rows); v=np.stack([r.mean(0),(r[1]-r[0])/0.06],1); out.setdefault(L[i]['name'],[]).append(v); print(i,L[i]['name'],'solved %+.3f|%+.2f; at its strength: two rounds %+.3f|%+.2f, end %+.3f|%+.2f, three atoms %+.3f|%+.2f; at the law\'s: two rounds %+.3f|%+.2f, end %+.3f|%+.2f, three atoms %+.3f|%+.2f'%(L[i]['name']and tuple(v.ravel())))
for n,v in out.items():
    v=np.array(v); k=len(v)
    for j,nm in((1,'two rounds, its strength'),(2,'the end'),(3,'three atoms')): d=v[:,0]-v[:,j]; print(n,k,'solved less',nm,'%+.3f +- %.3f | %+.2f +- %.2f'%(d[:,0].mean(),d[:,0].std(ddof=1)/k**.5 if k>1 else 9,d[:,1].mean(),d[:,1].std(ddof=1)/k**.5 if k>1 else 9))
    d=v[:,6]-v[:,4]; print(n,'at the law\'s strength, three atoms less two rounds %+.3f | %+.2f'%tuple(d.mean(0)))
