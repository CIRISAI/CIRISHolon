# the turnings' own motion pulls the arms: free energy of a molecule's arms with an outward pull F = K/r on each arm (K the kinetic energy of its turning, r the rigid arm)
# on the 1,248 kept molecules; then the line on the pairs' and triples' words        on trial
import json,glob,subprocess,sys,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; A=S+'gap/iceread/engine/kernel/water_runs/arms/runs/'; I=S+'gap/iceread/engine/kernel/water_runs/ice/'
R={n:[json.loads(l) for f in sorted(glob.glob(A+n+'_*of2.jsonl')) for l in open(f)] for n in ('ice240','liq300')}
F={'ice240':3.61,'liq300':3.23}
def levels(ps):
    f=S+'crowd/ask_turn.json'; json.dump([dict(name=str(i),p=p) for i,p in enumerate(ps)],open(f,'w')); return json.loads(subprocess.run(['node',I+'levels17.mjs',f],capture_output=True,text=True,check=True).stdout)
rows=[]
for n in R:
    for fn in (F[n],3.4):
        ask=[[0,0,0,0,0,0],[-fn,-fn,0,0,0,0]]; 
        for x in R[n]:
            p=[a+b for a,b in zip(x['P'],x['O'])]; ask+= [p,[p[0]-fn,p[1]-fn]+p[2:]]
        L=levels(ask); free=L[1]['level']-L[0]['level']; y=np.array([L[2*i+3]['level']-L[2*i+2]['level']-free for i in range(len(R[n]))]); ln=np.array([x['ln'] for x in R[n]]); d=np.array([L[2*i+2]['d'][:2] for i in range(len(R[n]))]).mean(1); d0=np.mean(L[0]['d'][:2])
        m=lambda v,l:v[ln==l].mean(); e=lambda v,l:v[ln==l].std()/np.sqrt((ln==l).sum())
        print(n,'F %.2f'%fn,'free molecule %.4f'%free,'arms free %.4f, in the crowd %.4f'%(d0,m(d,0)),'gain %.4f +- %.4f'%(m(y,0),e(y,0)),'slope in ln V %.2f'%((m(y,0.015)-m(y,-0.015))/0.09),'push at 1 g/cm3 %.1f MPa'%(-(m(y,0.015)-m(y,-0.015))/0.09/18.0153*1000))
        if fn==3.4: rows+=[([1,x['pairs'],x['both'],x['own']],v,n,x['ln']) for x,v in zip(R[n],y)]
X=np.array([r[0] for r in rows]); Y=np.array([r[1] for r in rows]); c,*_=np.linalg.lstsq(X,Y,rcond=None); print('one line, both phases, F 3.40:',c.round(4),'left %.4f of %.4f'%((Y-X@c).std(),Y.std()))
for n in R:
    for l in (-0.015,0,0.015): k=[i for i,r in enumerate(rows) if r[2]==n and r[3]==l]; print('  ',n,l,'gain %.4f, by the line %.4f'%(Y[k].mean(),(X@c)[k].mean()))
json.dump(list(c),open(S+'crowd/map/turn.json','w'))
