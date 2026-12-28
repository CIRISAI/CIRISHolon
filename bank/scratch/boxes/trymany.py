import sys,time,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); import manybox as B; from temps import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; base=B.Law(D+'rigid.json'); L=[B.Law(D+n+'.json') for n in ('partP','partO','partI','partL','crowd1')]; print([l.c6-base.c6 for l in L],[l.c9-base.c9 for l in L])
p,idx,BB,r,e,f,v=frame('00_dlpoly_298K')[0]; X=B.rigid(r[5]/B.B0,base); box=BB[5]/B.B0; t=time.time(); a=B.many(base,L,X,box=box)*B.KJ/len(X); print(a,'%.2f s'%(time.time()-t)); t=time.time(); e0=B.energy(base,X,box=box); print([(B.energy(l,X,box=box)-e0)*B.KJ/len(X) for l in L],'%.2f s'%(time.time()-t))
