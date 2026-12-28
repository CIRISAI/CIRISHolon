# the 89 new crowds of 9 once more, each with numbers formed without its own middle water (its 5 and its 17 were in the forming): the same form, nothing chosen here
import json,glob,sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; from build4 import own,BIG; from joint3 import Data
G='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; z=np.load(D+'snap_crowds.npz'); cS=np.load(D+'strength2_c.npy'); S={}
for g in ('small/got/*small9_*.jsonl','small/got/*second9_*.jsonl'):
    for f in glob.glob(G+g):
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
old=set(z['i9'].tolist()); at={int(i):k for k,i in enumerate(z['all_i9'])}; new=sorted(i for i in S if len(S[i])==2 and i not in old and i in at); k=[at[i] for i in new]; P=z['all_P9'][k]; ph=z['all_name9'][k]; Y=es(np.array([[S[i][-0.03],S[i][0.03]] for i in new]))
d=Data('os'); nm,c=load('os'); J=np.load(D+'numbers_os.npz')['jack']; c4=load('os','fours')[1]; c5=load('os','fives')[1]; ids=np.unique(np.concatenate([z[f'i{n}'] for n in (5,9,17)])); fold={}
for n in (5,9,17): fold.update(zip(z[f'i{n}'].tolist(),d.f[n].tolist()))
in17=set(z['i17'].tolist()); X=es(np.stack([pastS(P[:,a],own(P[:,a],cS,BIG),lambda p,s:parts(p,s,nm)) for a in (0,1)],1)); base,F=X[:,:,1],X[:,:,2:]
Xf=es(np.stack([pastS(P[:,a],flatS(forms.CROWD,P[:,a]),lambda p,s:np.stack([gatherE2(p,s),forms.atoms(p,forms.CROWD)],1)) for a in (0,1)],1))
print(len(new),'new; their 17s in the forming',sum(i in in17 for i in new),'their 5s',sum(i in fold for i in new))
V={'two rounds (flat)':Y-Xf[:,:,0],'three atoms (flat)':Y-Xf[:,:,1],'formed on all':Y-base-F@c,'formed on all, less the middle water\'s own fold':Y-base-np.array([f@J[fold[i]] for f,i in zip(F,new)]),'formed on fours alone':Y-base-F@c4,'formed on fours, 5, 9':Y-base-F@c5}
for t,o in V.items():
    print('%-50s'%t,*('%s %+.3f±%.3f|%+.2f±%.2f (%.2f|%.2f) '%(p,*np.ravel([[o[s][:,a].mean(),o[s][:,a].std(ddof=1)/s.sum()**.5] for a in (0,1)]),*np.sqrt((o[s]**2).mean(0))) for p,s in [(p,ph==p) for p in ('liq300','liq260','ice240')]+[('all',ph!='')]),flush=True)
