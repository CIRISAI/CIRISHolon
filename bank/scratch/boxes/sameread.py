# one frame of the spread walk read by both tools: the box tool (flexpull) and the slab tool (whole6), molecule by molecule
import json,sys,subprocess,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'; sys.path.insert(0,D0); B0=0.529177210903
n=sys.argv[1]; d=json.load(open(Q+n+'.json')); R=[json.loads(l) for l in open(Q+'read/%s_1of1.jsonl'%n)]; R=[r for r in R if r['ln']==0]; J=[]
import law7box as L; law=L.Law(D0+'rigid.json')
for f in (0,5): J.append({'key':f,'box':[d['side']/B0,d['side']/B0,400/B0],'r':(np.array(d['frames'][f]['r'])/B0).tolist(),'picks':[r['w'] for r in R if r['frame']==f]})
json.dump(J,open(D0+'tmp_same_%s.in'%n,'w')); subprocess.run(['node',D0+'flexpull.mjs',D0+'tmp_same_%s.in'%n,D0+'tmp_same_%s.out'%n],check=True); T=json.load(open(D0+'tmp_same_%s.out'%n))
for t in T:
    S=[r for r in R if r['frame']==t['key']]
    for i,s in enumerate(S): print(n,t['key'],s['w'],'whole %.4f box tool %.4f'%(s['whole'],t['W'][i]),'pull',np.round(np.array(s['P'])[:3]+np.array(s['O'])[:3],2),np.round(np.array(t['P'][i])[:3]+np.array(t['O'][i])[:3],2))
r=np.array(d['frames'][0]['r']).reshape(-1,3,3); a=np.linalg.norm(r[:,1]-r[:,0],axis=1); print('arm in the frames',a.min(),a.max(),'law arm',law.arm*B0, 'angle',np.degrees(np.arccos((((r[:,1]-r[:,0])*(r[:,2]-r[:,0])).sum(1))/a/np.linalg.norm(r[:,2]-r[:,0],axis=1))).mean())
