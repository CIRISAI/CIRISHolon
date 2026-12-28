# are any fours the same set twice (then folds would leak), and are any of them sets of the crowds? By the six O-O distances and the sixteen O-H ones, sorted, to 1e-4 bohr
import sys,itertools,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; from build4 import own,BIG; from joint3 import Data,PH
import json,glob
q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); pr=list(itertools.combinations(range(4),2))
def key(P): O=P[:,:,0]; d=np.sort(np.stack([np.linalg.norm(O[:,a]-O[:,b],axis=1) for a,b in pr],1),1); return d
a=key(q['P'][:,0]); from scipy.spatial import cKDTree; t=cKDTree(a); p=t.query_pairs(1e-3,output_type='ndarray'); print('fours',len(a),'pairs of the same set',len(p)); g=np.arange(len(a))
for i,j in p: g[g==g[j]]=g[i]
n=len(np.unique(g)); print('different sets',n)
Q=np.array([(0,)+c for c in itertools.combinations(range(1,17),3)])
for m in (5,9,17): P=z[f'P{m}'][:,0]; I=Q[(Q<m).all(1)]; b=key(P[:,I].reshape(-1,4,3,3)); dd,_=t.query(b); print('sets of four holding the middle water in the crowds of',m,':',len(b),'of them among the fours',int((dd<1e-3).sum()),'; within 0.01',int((dd<1e-2).sum()))
# folds that keep a set's copies together, the same twenty
d=Data('os'); nm,c=load('os'); I=[d.nm.index(x) for x in nm]; o0=d.left(I,(4,))[1][4]; rng=np.random.default_rng(5); f=rng.integers(0,8,len(a)); d.f[4]=f[np.unique(g,return_inverse=True)[1]] if n<len(a) else d.f[4]; o1=d.left(I,(4,))[1][4]; print('fours held out by rows %.4f|%.3f, by different sets %.4f|%.3f'%(*np.sqrt((o0**2).mean(0)),*np.sqrt((o1**2).mean(0))))
# the forty-five products (no choice made with a crowd in view), formed on the fours alone and on fours, 5, 9, on the 89 new crowds of 9
S={}
for G in ('small/got/*small9_*.jsonl','small/got/*second9_*.jsonl'):
    for h in glob.glob('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'+G):
        for l in open(h):
            if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
old=set(z['i9'].tolist()); at={int(i):k for k,i in enumerate(z['all_i9'])}; new=sorted(i for i in S if len(S[i])==2 and i not in old and i in at); k=[at[i] for i in new]; P=z['all_P9'][k]; ph=z['all_name9'][k]; Y=es(np.array([[S[i][-0.03],S[i][0.03]] for i in new])); print(len(new),'new crowds of 9')
for tag in ('flatend','os'):
    d=Data(tag); J=d.pick('touch','selfs','bonds'); names=[d.nm[i] for i in J]; X=es(np.stack([pastS(P[:,a],flatS(forms.CROWD,P[:,a]) if tag=='flatend' else own(P[:,a],np.load(D+'strength2_c.npy'),BIG),lambda p,s:parts(p,s,names)) for a in (0,1)],1))
    for use in ((4,),(4,5,9)):
        c=d.fit(J,use); o=Y-X[:,:,1]-X[:,:,2:]@c; h=d.r[17]-d.X[17][:,:,J]@c
        for t,v,w in (('new 9',o,ph),('17',h,d.N[17])): print(tag,len(J),'numbers formed on',use,t,*('%s %+.3f±%.3f|%+.2f±%.2f (%.2f|%.2f) '%(p,*np.ravel([[v[s][:,a].mean(),v[s][:,a].std(ddof=1)/s.sum()**.5] for a in (0,1)]),*np.sqrt((v[s]**2).mean(0))) for p,s in [(p,w==p) for p in PH]+[('all',w!='')]),flush=True)
