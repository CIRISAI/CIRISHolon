# the words, the level, the trial line on the resting crystal and on the thermal frames: means and slopes in ln V        on trial
import json,glob,subprocess,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; A=S+'gap/iceread/engine/kernel/water_runs/arms/runs/'; I=S+'gap/iceread/engine/kernel/water_runs/ice/'
C1=np.array([-0.1425,0.5747,1.5876,1.4266]); Q=np.array(json.load(open(S+'crowd/map/coef.json')))
def levels(ps):
    f=S+'crowd/ask_r.json'; json.dump([dict(name=str(i),p=p) for i,p in enumerate(ps)],open(f,'w')); return json.loads(subprocess.run(['node',I+'levels17.mjs',f],capture_output=True,text=True,check=True).stdout)
def show(tag,files):
    R=[json.loads(l) for f in files for l in open(f)]; K=sorted({(x['frame'],x['w'],f) for f in ['a'] for x in R}); by={(x['frame'],x['w'],x['ln']):x for x in R}; mol=sorted({(x['frame'],x['w']) for x in R}); X=lambda x:np.array([1,x['pairs'],x['both'],x['own']])
    T={'pairs':lambda x:x['pairs'],'both':lambda x:x['both'],'own':lambda x:x['own'],'law 7 words':lambda x:x['pairs']+x['both']+x['own'],'whole level':lambda x:x['whole'],'trial line':lambda x:X(x)@C1,'final line':lambda x:X(x)@Q}
    print(tag,len(mol),'molecules'); 
    for k,f in T.items():
        a=np.array([[f(by[m+(l,)]) for l in (-0.015,0,0.015)] for m in mol]); s=(a[:,2]-a[:,0])/0.09; n=len(mol)**.5; print('  %-12s %8.3f +- %.3f   slope %7.2f +- %.2f'%(k,a[:,1].mean(),a[:,1].std()/n,s.mean(),s.std()/n))
    return mol,by
mol,by=show('rest, side 21.85 A',sorted(glob.glob(A+'icerest_?_1of1.jsonl'))); show('ice 240 K',sorted(glob.glob(A+'ice240_*of2.jsonl')))
ps=[[a+b for a,b in zip(by[m+(l,)]['P'],by[m+(l,)]['O'])] for m in mol for l in (-0.015,0,0.015)]; L=levels(ps); d=np.array([sum(x['d'][:2])/2 for x in L]).reshape(-1,3); c=np.array([sum(x['c'][1:])/2 for x in L]).reshape(-1,3)
print('rest: arms',d.mean(0).round(4),'stretch',c.mean(0).round(1),'slopes of the pull (arms)',np.array([(p[0]+p[1])/2 for p in ps]).reshape(-1,3).mean(0).round(2),'curves',np.array([(p[3]+p[4])/2 for p in ps]).reshape(-1,3).mean(0).round(2))
# the thermal molecules' added pull beside their own
C=S+'crowd/cloud/'; P={(p['name'],p['frame'],p['w'],p['ln']):p for ph in ('ice','liq') for p in json.load(open(C+f'joint_{ph}.json'))['places']}; J={(r['name'],r['frame'],r['w'],r['ln']):r for f in glob.glob(C+'joint_*of*.jsonl') for r in map(json.loads,open(f))}
for n in ('ice240','liq300'):
    k=[q for q in J if q[0]==n]; D=np.array([[sum(s['longer'][1][i]-s['rest'][1][i] for s in J[q]['sets']) for i in range(4)] for q in k]); B=np.array([[P[q]['P'][i]+P[q]['O'][i] for i in (0,1,3,4)] for q in k]); near=np.array([np.mean([a[0]+a[1] for a in P[q]['arms'][1:]])/2 for q in k])
    print(n,'own pull slopes %.2f curves %.2f; added slopes %.2f +- %.2f curves %.2f +- %.2f; the neighbours arms %.4f; ratio of slopes %.4f'%(B[:,:2].mean(),B[:,2:].mean(),D[:,:2].mean(),D[:,:2].mean(1).std()/len(k)**.5,D[:,2:].mean(),D[:,2:].mean(1).std()/len(k)**.5,near.mean(),D[:,:2].mean()/B[:,:2].mean()))
