import numpy as np, json
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/lit/icedens/out/tables/'; d=np.load(D+'2b.npz'); h,x=d['h'],d['x']
R=np.linalg.norm(x[:,3]-x[:,0],axis=1)
def geo(w):
    u=w[:,1]-w[:,0]; v=w[:,2]-w[:,0]; a=np.linalg.norm(u,axis=1); b=np.linalg.norm(v,axis=1); return a,b,np.degrees(np.arccos((u*v).sum(1)/a/b))
g=[geo(x[:,:3]),geo(x[:,3:])]; ok=np.ones(len(h),bool)
for a,b,t in g: ok&=(abs(a-0.9665)<0.08)&(abs(b-0.9665)<0.08)&(abs(t-103.94)<9)
ok&=(R>2.45)&(R<7.9)
idx=np.where(ok)[0]; print(ok.sum(),'pairs kept of',len(h)); json.dump([{'i':int(i),'x':x[i].reshape(-1).tolist()} for i in idx],open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/in2.json','w'))
print(np.histogram(R[ok],bins=[2.45,2.6,2.7,2.8,2.9,3.0,3.2,3.5,4,5,6,8]))
