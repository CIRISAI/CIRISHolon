import numpy as np, json
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/lit/icedens/out/tables/'; d=np.load(D+'3b.npz'); h,x=d['h'],d['x']
def geo(w):
    u=w[:,1]-w[:,0]; v=w[:,2]-w[:,0]; a=np.linalg.norm(u,axis=1); b=np.linalg.norm(v,axis=1); return a,b,np.degrees(np.arccos((u*v).sum(1)/a/b))
g=[geo(x[:,3*k:3*k+3]) for k in range(3)]; print('arms',[np.round((a.mean(),a.std(),b.mean(),t.mean(),t.std()),3) for a,b,t in g])
O=x[:,[0,3,6]]; r=np.stack([np.linalg.norm(O[:,i]-O[:,j],axis=1) for i,j in ((0,1),(0,2),(1,2))],1); s=np.sort(r,1)
ok=np.ones(len(h),bool)
for a,b,t in g: ok&=(abs(a-0.9665)<0.08)&(abs(b-0.9665)<0.08)&(abs(t-103.94)<9)
print(ok.sum(),'of',len(h),'near the rest arms'); ice=ok&(s[:,0]>2.6)&(s[:,1]<3.05)&(s[:,2]>4.1)&(s[:,2]<4.9); print('ice-like by oxygens',ice.sum())
print('least O-O',np.histogram(s[ok,0],bins=[0,2.4,2.6,2.7,2.8,2.9,3.0,3.5,4,9])); print('mean 3b energy, kJ/mol, of the ice-like',(h[ice,1]*4.184).mean().round(3),(h[ice,1]*4.184).std().round(3))
idx=np.where(ok)[0]; json.dump([{'i':int(i),'x':x[i].reshape(-1).tolist()} for i in idx],open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/in3.json','w'))
