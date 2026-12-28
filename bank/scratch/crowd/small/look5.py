import json,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/small/'; n=sys.argv[1]; z=np.load(D+f'forms_list{n}.npz'); V=dict(zip(z['i'].tolist(),z['v'])); N=dict(zip(z['i'].tolist(),z['name'].tolist())); S={}; S2={}
for f in glob.glob(D+f'got/*small{n}_*.jsonl')+glob.glob(D+f'got/*second{n}_*.jsonl'):
    for l in open(f):
        if l.strip().endswith('}'):
            r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
            if 'second' in r: S2.setdefault(r['i'],{})[r['ln']]=r['second']['past']
e=lambda v:np.array([(v[0]+v[1])/2,(v[1]-v[0])/0.06]); nm=['rounds/crowd','end/crowd','atoms/crowd','rounds/law','end/law','atoms/law']
for ph in ('liq300','liq260','ice240'):
    I=[i for i in S if N[i]==ph and len(S[i])==2]
    if len(I)<3: continue
    Y=np.array([e([S[i][-0.03],S[i][0.03]]) for i in I]); al=[i for i in V if N[i]==ph]; print(ph,len(I),'of',len(al),'solved %+.3f | %+.2f'%tuple(Y.mean(0)),'+- %.3f | %.2f'%tuple(Y.std(0)/len(I)**.5))
    J=[i for i in I if len(S2.get(i,{}))==2]
    if len(J)>2: Z=np.array([e([S2[i][-0.03],S2[i][0.03]]) for i in J]); W=np.array([e([S[i][-0.03],S[i][0.03]]) for i in J]); print('   second order adds on %d: %+.4f | %+.3f to %+.4f | %+.3f ; line %.3f %.3f'%(len(J),*Z.mean(0),*W.mean(0),*((W[:,q]*Z[:,q]).sum()/(W[:,q]**2).sum() for q in (0,1))))
    for j,m in enumerate(nm):
        X=np.array([e(V[i][:,j]) for i in I]); d=Y-X; print('   %-13s %+.3f | %+.2f ; solved less it %+.4f +- %.4f | %+.3f +- %.3f ; rms %.3f | %.2f ; corr %.2f %.2f ; line %.2f %.2f'%(m,*X.mean(0),d[:,0].mean(),d[:,0].std()/len(I)**.5,d[:,1].mean(),d[:,1].std()/len(I)**.5,*((d**2).mean(0)**.5),*(np.corrcoef(X[:,q],Y[:,q])[0,1] for q in (0,1)),*(np.polyfit(X[:,q],Y[:,q],1)[0] for q in (0,1))))
