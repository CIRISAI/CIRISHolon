import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); rng=np.random.default_rng(11); out=[]
near=[]; O=q['P'].mean(1)[:,:,0]
for k in range(260):
    i=int(rng.integers(len(q['P']))); w=int(rng.integers(4)); a=int(rng.integers(2)); P=q['P'][i,a]; o=[w]+[j for j in range(4) if j!=w]; out.append(dict(i=i*10+w+100000*a,name='four %d %d %d'%(i,w,a),P=P[o].tolist()))
json.dump(out,open(D+'lone_fours.json','w'))
out=[]
for k in range(45):
    i=int(rng.integers(360)); w=0 if k%3==0 else int(rng.integers(1,5)); a=int(rng.integers(2)); P=z['all_P5'][i,a]; o=[w]+[j for j in range(5) if j!=w]; out.append(dict(i=i*10+w+100000*a,name='five %d %d %d'%(i,w,a),P=P[o].tolist()))
json.dump(out,open(D+'lone_fives.json','w'))
out=[]
for k,(i,w,a) in enumerate([(5,0,0),(5,0,1),(5,2,0),(5,10,0),(5,16,0),(140,3,0),(140,12,0),(260,2,0),(260,14,0)]):
    P=z['all_P17'][i,a]; o=[w]+[j for j in range(17) if j!=w]; out.append(dict(i=i*100+w+100000*a,name='seventeen %d %d %d'%(i,w,a),P=P[o].tolist()))
json.dump(out,open(D+'lone_17.json','w'))
