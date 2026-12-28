# the second order's own part of the crowds beside what the change of strengths gives in the form; and the strengths' model on the waters of a 17 solved alone
import json,glob,sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; import strength as S0, strength2 as ST; from build4 import BIG,K1
cS=np.load(D+'strength2_c.npy'); P,Y=S0.read('lone_17'); print('waters of a 17 solved alone in its functions: the model less solved',(ST.model(cS,BIG,P,K1)-Y).round(3).tolist(),'solved',Y.round(3).tolist())
z=np.load(D+'snap_crowds.npz'); nm,c=load('os'); G='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; r=np.array([0.7614/0.8019,*(np.array([9.1495,8.9058,8.836])/np.array([8.6835,7.3462,7.9232]))]); a=flat(forms.CROWD); w1=dict(mu=a[0],al=tuple(a[1:])); w2=dict(mu=a[0]*r[0],al=tuple(a[1:]*r[1:]))
for n in (5,9):
    A={};B={}
    for g in (f'small/got/*small{n}_*.jsonl',f'small/got/*second{n}_*.jsonl'):
        for f in glob.glob(G+g):
            for l in open(f):
                if l.strip().endswith('}'):
                    x=json.loads(l)
                    if 'second' in x: A.setdefault(x['i'],{})[x['ln']]=x['past']; B.setdefault(x['i'],{})[x['ln']]=x['second']['past']
    at={int(i):k for k,i in enumerate(z[f'all_i{n}'])}; ids=sorted(i for i in B if len(B[i])==2 and i in at); k=[at[i] for i in ids]; P=z[f'all_P{n}'][k]; ph=z[f'all_name{n}'][k]; s=es(np.array([[B[i][-0.03],B[i][0.03]] for i in ids])); hf=es(np.array([[A[i][-0.03],A[i][0.03]] for i in ids]))
    F={t:es(np.stack([pastS(P[:,b],flatS(w,P[:,b]),lambda p,u:parts(p,u,nm)) for b in (0,1)],1)) for t,w in (('mf',w1),('so',w2))}; V={t:np.stack([x[:,:,0],x[:,:,1]+x[:,:,2:]@c],0) for t,x in F.items()}; dv=V['so']-V['mf']
    for p in ('liq300','liq260','ice240'):
        t=ph==p; q=t.sum()**.5; print('%d %s %d: second order\'s own part %+.3f±%.3f|%+.2f±%.2f (rms %.3f|%.2f); the change of strengths gives by two rounds %+.3f|%+.2f, by the form %+.3f|%+.2f (rms of what stays %.3f|%.2f; corr %.2f %.2f); mean field less the form at one strength for all %+.3f±%.3f|%+.2f±%.2f'%(n,p,t.sum(),s[t][:,0].mean(),s[t][:,0].std(ddof=1)/q,s[t][:,1].mean(),s[t][:,1].std(ddof=1)/q,*np.sqrt((s[t]**2).mean(0)),*dv[0][t].mean(0),*dv[1][t].mean(0),*np.sqrt(((s-dv[1])[t]**2).mean(0)),*(np.corrcoef(s[t][:,b],dv[1][t][:,b])[0,1] for b in (0,1)),*np.ravel([[(hf-V['mf'][1])[t][:,b].mean(),(hf-V['mf'][1])[t][:,b].std(ddof=1)/q] for b in (0,1)])),flush=True)
