# crowds solved since the snapshot the form was made on: neither its numbers nor its choice saw them
import json,glob,sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; from build4 import own,BIG
G='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; z=np.load(D+'snap_crowds.npz'); cS=np.load(D+'strength2_c.npy'); nm,c=load('os'); nf,cf=load('flatend'); _,c4=load('os','fours')
pat={5:['small/got/*small5_*.jsonl','small/got/*second5_*.jsonl'],9:['small/got/*small9_*.jsonl','small/got/*second9_*.jsonl'],17:['whole17/got/whole17_*.jsonl','cold260/crowds/*.jsonl']}
for n in (5,9,17):
    S={};S2={}
    for g in pat[n]:
        for f in glob.glob(G+g):
            for l in open(f):
                if l.strip().endswith('}'):
                    r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
                    if 'second' in r: S2.setdefault(r['i'],{})[r['ln']]=r['second']['past']
    old=set(z[f'i{n}'].tolist()); at={int(i):k for k,i in enumerate(z[f'all_i{n}'])}; new=sorted(i for i in S if len(S[i])==2 and i not in old and i in at); sec=sorted(i for i in S2 if len(S2[i])==2 and i in at); print(n,'solved now',sum(len(v)==2 for v in S.values()),'new since the snapshot',len(new),'with second order',len(sec))
    for what,ids in (('new',new),('second order',sec)):
        if not ids: continue
        k=[at[i] for i in ids]; P=z[f'all_P{n}'][k]; ph=z[f'all_name{n}'][k]; hf=es(np.array([[S[i][-0.03],S[i][0.03]] for i in ids]))
        if what=='new':
            X=es(np.stack([pastS(P[:,a],own(P[:,a],cS,BIG),lambda p,s:parts(p,s,nm)) for a in (0,1)],1)); Xf=es(np.stack([pastS(P[:,a],flatS(forms.CROWD,P[:,a]),lambda p,s:parts(p,s,nf)) for a in (0,1)],1)); T=(('two rounds, flat',Xf[:,:,0]),('the form, own strengths',X[:,:,1]+X[:,:,2:]@c),('the form of fours alone',X[:,:,1]+X[:,:,2:]@c4),('the form, flat',Xf[:,:,1]+Xf[:,:,2:]@cf)); Y=hf
        else:
            w2=dict(mu=0.7614*0.7952/0.8019,al=tuple(np.array([9.1495,8.9058,8.836])*np.array([9.167,7.673,8.32])/np.array([8.6835,7.3462,7.9232]))); X=es(np.stack([pastS(P[:,a],flatS(w2,P[:,a]),lambda p,s:parts(p,s,nm)) for a in (0,1)],1)); Y=hf+es(np.array([[S2[i][-0.03],S2[i][0.03]] for i in ids])); T=(('two rounds, second order\'s strengths',X[:,:,0]),('the form, second order\'s strengths',X[:,:,1]+X[:,:,2:]@c)); print('   second order\'s strengths taken for a crowd',{k:np.round(v,3) for k,v in w2.items()},'mean field %+.3f|%+.2f second order adds %+.3f|%+.2f'%(*hf.mean(0),*(Y-hf).mean(0)))
        for p in ('liq300','liq260','ice240','all'):
            t=(ph==p)|(p=='all'); 
            if t.sum()<3: continue
            q=t.sum()**.5; print('   %s %s %3d solved %+.3f|%+.2f'%(what,p,t.sum(),*Y[t].mean(0)),*('; less %s %+.3f±%.3f|%+.2f±%.2f (%.2f|%.2f)'%(m,(Y-v)[t][:,0].mean(),(Y-v)[t][:,0].std(ddof=1)/q,(Y-v)[t][:,1].mean(),(Y-v)[t][:,1].std(ddof=1)/q,*np.sqrt(((Y-v)[t]**2).mean(0))) for m,v in T),flush=True)
