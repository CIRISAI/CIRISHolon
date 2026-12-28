# the neighbours' pull on every water's arms in the published frames, kept a water: pullsF.py KIND SET N OUTDIR a/b
import sys,json,subprocess,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,st,cnt,OUT,share=sys.argv[1:6]; a,b=[int(x) for x in share.split('/')]; law=L.Law(D0+'rigid.json'); p,idx,B,r,e,f,v=frame(kind)[int(st)]; o=np.argsort(idx); o=o[np.linspace(0,len(o)-1,int(cnt)).round().astype(int)]; o=o[::-1]; os.makedirs(OUT,exist_ok=True)
arm0=law.arm; ang0=2*np.arctan2(law.sin,law.cos)
for q in o[a-1::b]:
    to=f'{OUT}/{kind[3:14]}_{st}_{q}.npz'
    if os.path.exists(to): continue
    t0=time.time(); X=r[q]/L.B0; box=B[q]/L.B0; d=X[:,1:]-X[:,:1]; l=np.linalg.norm(d,axis=-1); u=d/l[:,:,None]; ang=np.arccos((u[:,0]*u[:,1]).sum(-1)); x=np.concatenate([l-arm0,(ang-ang0)[:,None]],1); Y=L.rigid(X,law)
    tmp=D0+f'tmp_R_{kind[3:14]}_{a}of{b}'; json.dump([{'key':0,'box':box.tolist(),'r':Y.ravel().tolist()}],open(tmp+'.in','w')); subprocess.run(['node',D0+'flexpull.mjs',tmp+'.in',tmp+'.out'],check=True); T=json.load(open(tmp+'.out'))[0]
    np.savez(to,V=B[q].prod(),pub=e[q]*EV,x=x,P=np.array(T['P']),O=np.array(T['O']),W=np.array(T['W']),A=np.array(T['A'])); print(st,q,'%.0f s'%(time.time()-t0),flush=True)
