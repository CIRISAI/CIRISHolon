# the joint state of molecules of thermal frames: jointread.py  reads every joint_*_?of?.jsonl in cloud/ (and in the branches' copies laid there)
# level of the formed pull; the added slope and curve from the neighbours' longer arms by solved pairs and triples; half of what two share off
import json,subprocess,glob,sys,math
C='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/'; I='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/'
def levels(ps):
    f=C+'../ask_t.json'; json.dump([dict(name=str(i),p=p) for i,p in enumerate(ps)],open(f,'w')); return json.loads(subprocess.run(['node',I+'levels17.mjs',f],capture_output=True,text=True,check=True).stdout)
P={}
for ph in ('ice','liq'):
    for p in json.load(open(C+f'joint_{ph}.json'))['places']: P[p['name'],p['frame'],p['w'],p['ln']]=p
R={}
for f in sorted(glob.glob(C+'joint_*of*.jsonl')):
    for l in open(f): r=json.loads(l); R[r['name'],r['frame'],r['w'],r['ln']]=r
keys=[k for k in sorted(R) if k in P]; ask=[]; add=[]
tot=lambda r,n,w,o:[sum(s[w][o][k] for s in r['sets'] if len(s['set'])==n) for k in range(4)]
for k in keys:
    r=R[k]; D=[[b-a for a,b in zip(tot(r,n,'rest',1),tot(r,n,'longer',1))] for n in (1,2)]; add.append(D); p=P[k]; base=[a+b for a,b in zip(p['P'],p['O'])]; ask.append(base)
    # the two forms of the added pull: all, and by pairs alone, by triples alone
    for D1 in ([D[0][i]+D[1][i] for i in range(4)],D[0],D[1]): ask.append([base[0]+D1[0],base[1]+D1[1],base[2],base[3]+D1[2],base[4]+D1[3],base[5]])
L=levels(ask); out={}
for i,k in enumerate(keys):
    b,j,jp,jt=L[4*i:4*i+4]; D=add[i]; s=[D[0][x]+D[1][x] for x in range(4)]
    def gain(st,ad):
        # what two share: the added slope on the mean arm and the added curve on the mean square
        sh=ad[0]*st['d'][0]+ad[1]*st['d'][1]+0.5*(ad[2]*st['q'][0]+ad[3]*st['q'][1]); return st['level']-b['level']-0.5*sh
    out[k]=dict(level=b['level'],all=gain(j,s),pairs=gain(jp,D[0]),triples=gain(jt,D[1]),arms=sum(b['d'][:2])/2,longer=sum(j['d'][:2])/2,near=sum(a[0]+a[1] for a in P[k]['arms'][1:])/32,c0=sum(b['c'][1:])/2,c1=sum(j['c'][1:])/2)
    if '-v' in sys.argv: print(*k,{a:round(v,3) for a,v in out[k].items()})
def mean(v): n=len(v); m=sum(v)/n; return m,(sum((x-m)**2 for x in v)/max(n-1,1)/n)**.5
V={'ice240':18.0153/1.0,'liq300':18.0153/1.0}
for name in ('ice240','liq300'):
    mol=sorted({k[:3] for k in keys if k[0]==name}); two=[m for m in mol if m+(-0.015,) in out and m+(0.015,) in out]
    if not mol: continue
    print(name,len(mol),'molecules,',len(two),'at both spreads')
    for q in ('level','all','pairs','triples','arms','longer','c0','c1'):
        e=mean([sum(out[k][q] for k in keys if k[:3]==m)/sum(1 for k in keys if k[:3]==m) for m in mol]); s=mean([(out[m+(0.015,)][q]-out[m+(-0.015,)][q])/0.09 for m in two]) if two else (float('nan'),0)
        # push in MPa at 1 g/cm3, inward negative: -dE/dV, V = 18.0153 cm3/mol
        print(f'  {q:8s} {e[0]:9.3f} +- {e[1]:.3f}   slope in ln V {s[0]:8.2f} +- {s[1]:.2f}'+(f'   push {-1000*s[0]/18.0153:7.1f} +- {1000*s[1]/18.0153:.1f} MPa at 1 g/cm3' if q in ('level','all','pairs','triples') else ''))
