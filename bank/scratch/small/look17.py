import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; z=np.load(D+'whole17/models_0.npz'); L={r['i']:r['name'] for r in json.load(open(D+'whole17/list17.json'))}
V={int(i):v for i,v in zip(z['i'],z['v'])}; z=np.load(D+'cold260/models260.npz'); V.update({int(i):v for i,v in zip(z['i'],z['v'])}); L.update({r['i']:r['name'] for r in json.load(open(D+'cold260/cold17.json'))}); S={}
for f in glob.glob(D+'whole17/got/whole17_*.jsonl')+glob.glob(D+'cold260/crowds/*.jsonl'):
    for l in open(f):
        if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
e=lambda v:np.array([(v[0]+v[1])/2,(v[1]-v[0])/0.06]); nm=['rounds/crowd','end/crowd','atoms/crowd','rounds/law','end/law','atoms/law']
for n in ('liq300','liq260','ice240'):
    I=[i for i in S if L[i]==n and len(S[i])==2]; Y=np.array([e([S[i][-0.03],S[i][0.03]]) for i in I]); print(n,len(I),'solved %+.3f | %+.2f'%tuple(Y.mean(0)),'scatter %.3f | %.2f'%tuple(Y.std(0)))
    for j,m in enumerate(nm):
        X=np.array([e(V[i][:,j]) for i in I]); d=Y-X; print('   %-13s %+.3f | %+.2f ; solved less it %+.3f +- %.3f | %+.2f +- %.2f ; rms %.3f | %.2f ; corr %.2f %.2f ; slope of line %.2f %.2f'%(m,*X.mean(0),d[:,0].mean(),d[:,0].std()/len(I)**.5,d[:,1].mean(),d[:,1].std()/len(I)**.5,*((d**2).mean(0)**.5),*(np.corrcoef(X[:,q],Y[:,q])[0,1] for q in (0,1)),*(np.polyfit(X[:,q],Y[:,q],1)[0] for q in (0,1))))
