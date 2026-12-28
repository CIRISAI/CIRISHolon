from fit import *; from push2 import *
import json
d=data(300,60,seed=1); lo=[-0.3,0.1,0.05,0.05,0.05,-0.3,-0.3,0.4,-5,-5,-5,-3,-3,0.7]; hi=[1.2,0.9,5,5,7,0.3,0.3,5,5,5,5,4,4,1.5]; b0=np.load('fr2.npy')[1].tolist(); out={}
for tag,hb,hg,free in (('push alone, no stiffening',0,0,[0,1,2,3,4,5,6,7]),('second bending',1,0,[0,1,2,3,4,5,6,7]),('second and third',1,1,[0,1,2,3,4,5,6,7]),('second and third, coupling',1,1,[0,1,2,3,4,5,6,7,10]),('bendings free',1,1,[0,1,2,3,4,5,6,7,11,12])):
    p0=b0+[hb,hg,1.0]; p0[8]=p0[9]=0; p0[10]=0.006 if 10 in free else 0; print(tag,end=' ',flush=True); a,c=fit(one_full,p0,free,d,lo=lo,hi=hi); out[tag]=a.tolist(); json.dump(out,open('fr3.json','w'))
