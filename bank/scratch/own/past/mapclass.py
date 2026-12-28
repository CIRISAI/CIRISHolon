# the law's own twins (rows formed on): what the form leaves by how the three waters are bonded; draws by name
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; exec(open(D+'classes.py').read().split("def kind")[0].split('PL=')[0].split("for f in glob")[0]); src=open(D+'classes.py').read(); exec(src[src.index('def kind'):src.index("for n in ('ice'")])
R=json.load(open(D+'maprows2.json')); X=json.load(open(D+'maprows.json')); C=json.load(open(D+'mapcols.json')); N=json.load(open(D+'numbers.json')); A=np.memmap(D+'map.f32',dtype=np.float32,mode='r').reshape(-1,748); near=np.array(A@np.array(N['plain3']['C'],dtype=np.float32)); bend=np.array([c['bend'] for c in C]); t=np.array([r[0] for r in R]); miss=t-bend-near; fl=np.array([r[1] for r in R]); dr=np.array([r[2] for r in R]); me=np.array([r[3] for r in R]); print('rms miss',(miss**2).mean()**.5,'of',(t**2).mean()**.5)
np.save(D+'mapmiss.npy',miss)
i1=np.where(fl==1)[0]; print('twins side by side',(fl[i1+1]==2).all()); P=np.array([X[i]['x'] for i in range(len(X))]).reshape(-1,3,3,3)
for d in sorted(set(dr[i1])):
    k=i1[dr[i1]==d]; K=np.array([kind((P[i]+P[i+1])/2) for i in k]); sep=np.array([np.linalg.norm(P[i+1][1,0]-P[i+1][0,0])/np.linalg.norm(P[i][1,0]-P[i][0,0]) for i in k]); ln=3*np.log(np.median(sep)); print('draw',d,len(k),'twins, ln V apart %.4f'%ln,'; class: twins, mean miss, sum a molecule, slope')
    for c in sorted(set(K)): q=k[K==c]; m=(miss[q]+miss[q+1])/2*me[q]; g=(miss[q+1]-miss[q])/ln*me[q]; w=(t[q]+t[q+1])/2*me[q]; gs=(t[q+1]-t[q])/ln*me[q]; print('    %-24s %5d %+.4f   %+.4f +- %.4f   %+.3f +- %.3f   solved %+.3f | %+.2f'%(c,len(q),(miss[q]+miss[q+1]).mean()/2,m.sum(),m.std()*len(q)**.5,g.sum(),g.std()*len(q)**.5,w.sum(),gs.sum()))
