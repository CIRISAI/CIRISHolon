# the three points' answer (x7) against the solved triples at the turned and moved places of machine 9's spring.json: energies, and the second slopes of a water's six triples
import sys,json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x','rest','9','1','0','1','1.0']
exec(open(D+'past7.py').read().split("\nif __name__=='__main__':")[0])
I='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/'
sp=json.load(open(I+'spring.json')); pl=[p for p in sp['places'] if p['kind']=='triple']; W={}
for f in [I+'runs/solves.jsonl']+glob.glob(I+'shares/*/solves.jsonl'):
    for l in open(f):
        try: l=json.loads(l)
        except Exception: continue
        if l['why']==0 and l['tier']=='w': W[l['id']]=l['said'][1]*KJ
def tot(f,P): return f(P,axes(P.reshape(-1,3,3)).reshape(P.shape[:2]+(3,3))).sum(1)
def trip(f,P): return tot(f,P)-tot(f,P[:,[0,1]])-tot(f,P[:,[0,2]])-tot(f,P[:,[1,2]])
have=[p for p in pl if p['id'] in W]; P=np.array([p['x'] for p in have]).reshape(-1,3,3,3); s_=np.array([W[p['id']] for p in have]); a=trip(three,P); b=trip(lawans,P)
print(len(have),'solved triples at the spring\'s places; rms solved %.3f, solved less x7 %.3f (mean %.3f), solved less the law\'s own answer %.3f'%(np.sqrt((s_**2).mean()),np.sqrt(((s_-a)**2).mean()),(s_-a).mean(),np.sqrt(((s_-b)**2).mean())))
at={}
for p,x,y,z in zip(have,s_,a,b):
    v=at.setdefault((p['w'],p['move']),[0,0,0,0]); v[0]+=x; v[1]+=y; v[2]+=z; v[3]+=1
for w in range(5):
    for kind,hh,mv in (('turn',np.radians(20),(-20,20)),('go',0.15,(-0.15,0.15))):
        for ax in 'xyz':
            c=[at.get((w,f'{kind}.{ax}.{mv[0]}')),at.get((w,'rest')),at.get((w,f'{kind}.{ax}.{mv[1]}'))]
            if all(q and q[3]==6 for q in c): print(w,kind,ax,'solved %.1f x7 %.1f law\'s own %.1f'%tuple((c[0][k]+c[2][k]-2*c[1][k])/hh**2 for k in range(3)))
