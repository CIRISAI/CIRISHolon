# everything past triples that holds the middle water of each crowd: solved by the mean field, beside the law (two rounds, the end) and beside the law's form at the solves' own strength; kJ/mol a middle water, whole sets (a four counts whole here, a quarter of it a molecule)
import json,sys,glob,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; ARG=sys.argv[1:]; sys.argv=['x']; exec(open(D+'third/strength.py').read().split("\nif __name__")[0])
def x8of():
    g={}; R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")],g); exec(R7[R7.index('def damp(r,a)'):R7.index('def words(P,x)')],g); X8=np.load(D+'x8.npy'); return lambda q:np.concatenate([g['three'](q[k:k+500],X8) for k in range(0,len(q),500)])
CROWD=dict(mu=0.7952,al=(9.167,7.673,8.32))
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)+e2.shape[1:]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0)
def main():
    L={r['i']:r for r in json.load(open(D+'whole17/list17.json'))}; got={}
    for f in glob.glob(D+'whole17/got/*.jsonl'):
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); got.setdefault(r['i'],{})[r['ln']]=r
    ids=sorted(i for i in got if len(got[i])==2); x8=x8of(); W=[]
    for i in ids:
        P0=np.array(L[i]['P']).reshape(-1,3,3); row=[]
        for ln in (-0.03,0.03): O=P0[:,:1]; P=O*np.exp(ln/3)+(P0-O); a=past(P,lambda q:answer(q,LAW)); b=past(P,lambda q:answer(q,CROWD)); row.append([got[i][ln]['past'],a[2],a[5],b[2],b[5],past(P,x8)])
        W.append(row)
    W=np.array(W); N=['solved','the law, two rounds','the law, the end','the form at their strength, two rounds','the same, the end','x8 (at 1/0.9783)']
    for name in ('ice240','liq300'):
        k=np.array([L[i]['name']==name for i in ids]); n=k.sum()
        if not n: continue
        E=W[k].mean(1); G=(W[k,1]-W[k,0])/0.06; q=n**.5; f=lambda a:(a.mean(),a.std(ddof=1)/q if n>1 else np.nan); print(name,n,'crowds')
        for j,nm in enumerate(N): print('   %-40s %+.3f | %+.2f %s'%(nm,E[:,j].mean(),G[:,j].mean(),'' if not j else '; solved less it %+.3f +- %.3f | %+.2f +- %.2f, solved over it %.3f, scatter left %.3f of %.3f'%(f(E[:,0]-E[:,j])+f(G[:,0]-G[:,j])+((E[:,0]*E[:,j]).sum()/(E[:,j]**2).sum(),((E[:,0]-E[:,j])**2).mean()**.5,(E[:,0]**2).mean()**.5))))
        if 'all' in ARG:
            for i,e,g in zip(np.array(ids)[k],E,G): print('     ',i,' '.join('%+.2f|%+.1f'%(a,b) for a,b in zip(e,g)))
main()
