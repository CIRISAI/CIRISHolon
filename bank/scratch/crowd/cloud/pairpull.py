# one neighbour at a time: the pull on the arms of water 0 by pyscf, in the pair's functions and with each water in its own
import json,sys; sys.argv=['x','','','','','']; exec(open('pull17.py').read().split("if __name__")[0])
KJ=2625.499639479163; H=0.2265398977419864; HT=0.2664712974193606
P={p['move']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['strain']==0}
lib.num_threads(1); out={}
def pull(e): # e by move
    r=e['rest']; g=[]; c=[]
    for k,h in (('arm1',H),('arm2',H),('angle',HT)): g.append((e[k+'.+']-e[k+'.-'])/(2*h)*KJ); c.append((e[k+'.+']+e[k+'.-']-2*r)/h**2*KJ)
    return g+c
tot=[0]*6; tots=[0]*6
for j in (1,2,3,4,5,9):
    cp={}; own={}
    for m in MOVES:
        x=P[m][:9]+P[m][9*j:9*j+9]; a=sum(one(x,[0,1])[0]); cp[m]=a-sum(one(x,[0])[0])-sum(one(x,[1])[0]); own[m]=a-sum(one(x[:9],[0])[0])-sum(one(x[9:],[0])[0])
    a,b=pull(cp),pull(own); print(j,'in the pair\'s functions',[round(v,1) for v in a],'| each in its own',[round(v,1) for v in b],round(cp['rest']*KJ,2),round(own['rest']*KJ,2),flush=True)
    if j<5: tot=[p+q for p,q in zip(tot,a)]; tots=[p+q for p,q in zip(tots,b)]
print('the four: ',[round(v,1) for v in tot],'|',[round(v,1) for v in tots])
