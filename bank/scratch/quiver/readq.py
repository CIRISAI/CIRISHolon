# does the line of the whole level, formed on classical frames, hold on frames of the quivering ice: level and slope in ln V
import json,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; A=S+'gap/iceread/engine/kernel/water_runs/arms/runs/'; q=S+'quiver/read/'
f3=lambda x:[1.0,x['pairs'],x['both'],x['own']]
T=[json.loads(l) for n in ('ice240','liq300') for f in sorted(glob.glob(A+n+'_*of2.jsonl')) for l in open(f)]
X=np.array([f3(x) for x in T]); Y=np.array([x['whole'] for x in T]); d,*_=np.linalg.lstsq(X,Y,rcond=None); print('level = ',d.round(4),'rest %.3f'%(Y-X@d).std()); C1=np.array([-0.1425,0.5747,1.5876,1.4266])
def show(tag,R):
    ln=np.array([x['ln'] for x in R]); key=[(x['frame'],x['w']) for x in R]; g=lambda f:np.array([f(x) for x in R])
    w={'pairs':g(lambda x:x['pairs']),'both':g(lambda x:x['both']),'own':g(lambda x:x['own']),'built':g(lambda x:x['built']),'law 7 words':g(lambda x:x['pairs']+x['both']+x['built']),'whole level':g(lambda x:x['whole']),'level line':g(lambda x:np.dot(f3(x),d)),'crowd1 line':g(lambda x:np.dot(f3(x),C1)),'stretch':g(lambda x:(x['low']+x['high'])/2),'bend':g(lambda x:x['bend']),'pull arm1':g(lambda x:x['P'][0]+x['O'][0]),'pull arm2':g(lambda x:x['P'][1]+x['O'][1]),'pull angle':g(lambda x:x['P'][2]+x['O'][2]),'curve arm':g(lambda x:(x['P'][3]+x['O'][3]+x['P'][4]+x['O'][4])/2),'curve angle':g(lambda x:x['P'][5]+x['O'][5]),'arms':g(lambda x:sum(x['means'][:2])/2)}
    w['whole less line']=w['whole level']-w['level line']; w['whole less words']=w['whole level']-w['law 7 words']; fr=np.array([k[0] for k in key])
    ix={(k,l):i for i,(k,l) in enumerate(zip(key,ln))}; ks=[k for k in key if (k,0.015) in ix and (k,-0.015) in ix]; ks=list(dict.fromkeys(ks)); up=[ix[k,0.015] for k in ks]; dn=[ix[k,-0.015] for k in ks]; f=np.array([k[0] for k in ks])
    def by(v,fr): m=np.array([v[fr==z].mean() for z in np.unique(fr)]); return v.mean(),(m.std(ddof=1)/len(m)**.5 if len(m)>1 else 0)
    print(tag,len(ks),'molecules of',len(np.unique(f)),'frames')
    for k,v in w.items():
        a,ea=by(v[ln==0],fr[ln==0]); s,es=by((v[up]-v[dn])/0.09,f); print('  %-17s mean %9.4f +- %.4f   slope in ln V %9.3f +- %.3f'%(k,a,ea,s,es))
import sys
for n in sys.argv[1:] or ('ice240','c240','l240','t240','t120'):
    R=[json.loads(l) for f in sorted(glob.glob((A if n in ('ice240','liq300') else q)+n+'_*of*.jsonl')) for l in open(f)]; show(n,R)
