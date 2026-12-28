import sys,json,os; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack')
import numpy as np, forms, itertools
H='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree/'; es=forms.es
def rows(name,job): f=H+f'rows_{name}_{job}.jsonl'; return {r['i']:r for r in (json.loads(l) for l in open(f) if l.strip().endswith('}'))} if os.path.exists(f) else {}
def crowds(name,n,z=None):
    z=forms.crowds() if z is None else z; R=rows(name,str(n)); I=[k for k,i in enumerate(z[f'i{n}']) if int(i) in R]; return I,z[f'name{n}'][I],z[f'P{n}'][I],z[f'past{n}'][I],np.array([R[int(z[f'i{n}'][k])]['past'] for k in I]),np.array([R[int(z[f'i{n}'][k])]['triples'] for k in I]),z[f'triples{n}'][I]
def fours(name,kinds=('star','path','drawn'),q=None):
    q=forms.fours() if q is None else q; R={}
    for k in kinds: R.update(rows(name,k))
    I=np.array(sorted(R)); return I,q['name'][I],q['kind'][I],q['P'][I],q['four'][I],np.array([R[int(i)]['four'] for i in I]),np.array([R[int(i)]['three'] for i in I]),np.array([R[int(i)]['two'] for i in I])
def line(tag,Y,X,C=None):
    a,b=es(Y),es(X); d=a-b; k=len(d); r=k**.5; s=(a*b).sum(0)/(b*b).sum(0); sd=lambda v:v.std(ddof=1)/r if k>1 else np.nan
    print('%-24s %4d: solved %+.3f | %+.2f  form %+.3f | %+.2f  left %+.3f +- %.3f | %+.2f +- %.2f  rms %.3f | %.2f  corr %.3f %.3f  solved over form %.3f | %.3f'%(tag,k,*a.mean(0),*b.mean(0),d[:,0].mean(),sd(d[:,0]),d[:,1].mean(),sd(d[:,1]),*np.sqrt((d**2).mean(0)),*(np.corrcoef(a[:,c],b[:,c])[0,1] if k>2 else np.nan for c in (0,1)),*s))
if __name__=='__main__':
    name=sys.argv[1] if len(sys.argv)>1 else 'own'; z=forms.crowds()
    for n in (5,9,17):
        I,nm,P,Y,X,t3,T3=crowds(name,n,z)
        for ph in ('liq300','liq260','ice240'):
            s=nm==ph
            if s.sum()>1: line(f'crowds of {n} {ph}',Y[s],X[s])
    I,nm,kd,P,Y,X,_,_=fours(name)
    for k in ('drawn','star','path'):
        for ph in ('liq300','ice240'):
            s=(kd==k)&(nm==ph)
            if s.sum()>1: line(f'fours {k} {ph}',Y[s],X[s])
