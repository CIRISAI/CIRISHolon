# the coefficients of the trial words: the level alone on 1,248 molecules, the joint answer on the solved ones
import json,glob,ast,re,numpy as np,sys
C='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; A='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/arms/runs/'
R={n:[json.loads(l) for f in sorted(glob.glob(A+n+'_*of*.jsonl')) for l in open(f)] for n in ('ice240','liq300')}
W={(w['name'],w['frame'],w['w'],w['ln']):w for w in json.load(open(C+'cloud/joint_words.json'))}; J={}
for l in open(C+'joint_now.txt'):
    m=re.match(r'(ice240|liq300) (\d+) (\d+) (-?[\d.]+) (\{.*\})',l)
    if m: r=ast.literal_eval(m[5]); J[m[1],int(m[2]),int(m[3]),float(m[4])]=r['all']/(2-r['longer']/r['arms'])*1.0
f3=lambda x:[1.0,x['pairs'],x['both'],x['own']]
X=np.array([f3(W[k]) for k in J]); Y=np.array([J[k] for k in J]); c,*_=np.linalg.lstsq(X,Y,rcond=None); print(len(Y),'solved places: joint = ',c.round(4),'rest %.3f'%(Y-X@c).std()); c2,*_=np.linalg.lstsq(X[:,:1],Y,rcond=None)
S=np.array([X[:,0],X[:,1:].sum(1)]).T; cs,*_=np.linalg.lstsq(S,Y,rcond=None); print('   on the sum of words alone',cs.round(4),'rest %.3f'%(Y-S@cs).std())
XX,YY,g=[],[],[]
for n in R:
    for x in R[n]: XX.append(f3(x)); YY.append(x['whole']); g.append((n,x['ln']))
XX,YY=np.array(XX),np.array(YY); d,*_=np.linalg.lstsq(XX,YY,rcond=None); print('level =',d.round(4),'rest %.3f'%(YY-XX@d).std()); FOURTH=float(sys.argv[1]) if len(sys.argv)>1 else 1.09
for nm,t in (('three words',d+FOURTH*c),('the sum alone for the joint answer',d+FOURTH*np.array([cs[0],cs[1],cs[1],cs[1]]))):
    print(nm,'total coefficients',t.round(4))
    for n in R:
        q=lambda v,ln: np.array([v[i] for i in range(len(v)) if g[i]==(n,ln)]).mean(); p=XX@t; w7=np.array([x['pairs']+x['both']+x['built'] for x in R[n]]); l7=[x['ln'] for x in R[n]]; w=lambda ln: np.array([w7[i] for i in range(len(w7)) if l7[i]==ln]).mean()
        print('   ',n,'words of law 7 %.3f, slope %.2f; the trial %.3f, slope %.2f: past law 7 %.3f and %.1f MPa at 1 g/cm3'%(w(0),(w(0.015)-w(-0.015))/0.09,q(p,0),(q(p,0.015)-q(p,-0.015))/0.09,q(p,0)-w(0),((q(p,0.015)-q(p,-0.015))-(w(0.015)-w(-0.015)))/0.09/18.0153*1000))
    if nm=='three words': json.dump(list(t),open(C+'map/coef.json','w'))
