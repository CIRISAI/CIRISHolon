# the published liquid's frames at no pressure laid on the rigid water, for the kernel's level: moving/f_T.json { T, box (bohr), frames: [{ q, V (cubic angstrom), box, r (bohr) }] }
import sys,json,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); import manybox as B, temps as TT
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; base=B.Law(D+'boxes/rigid.json')
for T in (278,298,318,368):
    p,idx,BB,r,e,f,v=TT.frame(f'00_dlpoly_{T}K')[0]; o=np.argsort(idx); o=o[np.linspace(0,len(o)-1,min(100,len(o))).round().astype(int)]; out=[]
    for q in o: x=np.array(B.rigid(r[q]/B.B0,base)).reshape(-1,3,3); out.append(dict(q=int(q),V=float(BB[q].prod()),box=(BB[q]/B.B0).tolist(),r=np.round(x,6).ravel().tolist()))
    json.dump(dict(T=T,n=len(x),frames=out),open(D+f'moving/f_{T}.json','w')); print(T,len(out),len(x),out[0]['box'])
