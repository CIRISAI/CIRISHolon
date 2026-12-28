# crowds of the final law's liquid at 260 K for the whole solve: a middle water of a frame and its 16 nearest, as lists.py drew them at 300 K; the frames are the spread walk's own, one side of a draw
import json,hashlib,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cold260/'; B0=0.529177210903; rng=np.random.default_rng(2600)
F=[]
for k in (1,2,3,4):
    d=json.load(open(D+'got/c260_%d.json'%k))
    for j,f in enumerate(d['frames']): F.append((k,f['ps'],f['sg'],np.array(f['r'],float).reshape(-1,3,3),d['side']))
at=sorted(set((k,ps) for k,ps,sg,r,s in F)); print(len(F),'frames,',len(at),'instants'); out=[]; order=[]
while len(order)<120: o=list(range(len(at))); rng.shuffle(o); order+=o
arm=[]
for c in range(120):
    k,ps=at[order[c]]; sg=(1,-1)[int(rng.integers(2))]; _,_,_,r,s_=[f for f in F if f[:3]==(k,ps,sg)][0]
    O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v); sh[:,:2]=-s_*np.round(v[:,:2]/s_); q=np.linalg.norm(v+sh,axis=1); o=np.argsort(q)[:17]; P=(r[o]+sh[o][:,None]-O[w])/B0; assert o[0]==w
    arm+= [np.linalg.norm(P[:,1]-P[:,0],axis=1),np.linalg.norm(P[:,2]-P[:,0],axis=1)]
    out.append(dict(i=2000+c,name='liq260',frame=[k,ps,sg],water=w,far=round(float(q[o[-1]]),3),ln=[-0.03,0.03],P=np.round(P.ravel(),8).tolist()))
a=np.array(arm); print('arms %.6f to %.6f bohr'%(a.min(),a.max())); json.dump(out,open(D+'cold17.json','w')); far=[x['far'] for x in out]; print(len(out),'crowds; the sixteenth neighbour at %.2f angstrom in the mean, %.2f to %.2f'%(np.mean(far),min(far),max(far))); print(hashlib.sha256(open(D+'cold17.json','rb').read()).hexdigest())
z=json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/list17.json')); P=np.array(z[0]['P']).reshape(-1,3,3); print('a crowd at 300 K: arms %.6f; keys'%np.linalg.norm(P[3,1]-P[3,0]),list(z[0]))
