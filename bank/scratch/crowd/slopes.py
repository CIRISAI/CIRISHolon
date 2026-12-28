# the arms' level on the kept frames: law 7's words, the whole's level, the joint answer's line and the turning's, their means and slopes in ln V        on trial
import json,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; A=S+'gap/iceread/engine/kernel/water_runs/arms/runs/'
Q=json.load(open(S+'crowd/map/coef.json')); T=json.load(open(S+'crowd/map/turn.json')); C1=[-0.1425,0.5747,1.5876,1.4266]
for n in ('ice240','liq300'):
    R=[json.loads(l) for f in sorted(glob.glob(A+n+'_*of2.jsonl')) for l in open(f)]; ln=np.array([x['ln'] for x in R]); key=np.array([hash((x['frame'],x['w'])) for x in R])
    w={'law 7 words':np.array([x['pairs']+x['both']+x['own'] for x in R]),'pairs':np.array([x['pairs'] for x in R]),'both':np.array([x['both'] for x in R]),'own':np.array([x['own'] for x in R]),'whole level':np.array([x['whole'] for x in R]),'arms':np.array([sum(x['means'][:2])/2 for x in R]) if 'means' in R[0] else None}
    X=np.stack([np.ones(len(R)),w['pairs'],w['both'],w['own']],1); w['crowd1 line']=X@np.array(C1); w['final line']=X@np.array(Q); w['turning line']=X@np.array(T)
    print(n,len(R),'readings')
    for k,v in w.items():
        if v is None: continue
        a,b=v[ln==0.015],v[ln==-0.015]; ka,kb=key[ln==0.015],key[ln==-0.015]; o=np.argsort(ka); p=np.argsort(kb); d=(a[o]-b[p])/0.09
        print('  %-12s mean %8.3f +- %.3f   slope in ln V %7.2f +- %.2f'%(k,v[ln==0].mean(),v[ln==0].std()/np.sqrt((ln==0).sum()),d.mean(),d.std()/np.sqrt(len(d))))
