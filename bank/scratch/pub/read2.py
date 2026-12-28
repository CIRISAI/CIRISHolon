import json,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; d=np.load(S+'gap/lit/icedens/out/tables/2b.npz'); h,X=d['h'],d['x']; K=4.184
L=[r for k in (1,2,3,4) for r in json.load(open(S+f'pub/out2_{k}.json'))]; L.sort(key=lambda r:r['i']); L=[r for r in L if r['e7'] is not None]
i=np.array([r['i'] for r in L]); e7=np.array([r['e7'] for r in L]); an=np.array([r['ans'] for r in L]); p=np.array([r['p'] for r in L]); x=np.array([r['x'] for r in L]); pub=h[i,1]*K; x0=X[i]
R=np.linalg.norm(x0[:,3]-x0[:,0],axis=1)
rigid=e7-an.sum(1); lin=(p[:,:,:3]*x).sum((1,2)); quad=0.5*(p[:,:,3:]*x**2).sum((1,2)); mine=rigid+lin+quad
# the bonded kind: a hydrogen of one points to the other's oxygen
def ang(a,o,b):
    u=x0[:,a]-x0[:,o]; v=x0[:,b]-x0[:,o]; return np.degrees(np.arccos(np.clip((u*v).sum(1)/np.linalg.norm(u,axis=1)/np.linalg.norm(v,axis=1),-1,1)))
A=np.stack([ang(1,0,3),ang(2,0,3),ang(4,3,0),ang(5,3,0)],1); lowest=A.min(1)
if __name__=='__main__':
    print(len(L),'pairs'); off=mine-pub; print('all: rms',off.std().round(3),'mean',off.mean().round(3))
    for name,m0 in (('bonded, angle under 20',lowest<20),('all others',lowest>=20)):
        print(name)
        for lo,hi in ((2.45,2.55),(2.55,2.65),(2.65,2.7),(2.7,2.75),(2.75,2.8),(2.8,2.85),(2.85,2.9),(2.9,2.95),(2.95,3.0),(3.0,3.2),(3.2,3.5),(3.5,4),(4,4.5),(4.5,5),(5,6),(6,8)):
            m=m0&(R>=lo)&(R<hi)&(pub<20)
            if m.sum()<8: continue
            w=off[m]; print(f'  {lo:.2f}-{hi:.2f} {m.sum():5d} published {pub[m].mean():8.3f} law 7 less published {w.mean():7.3f} +- {w.std()/m.sum()**.5:.3f} sd {w.std():.3f} | linear part {lin[m].mean():.3f} square {quad[m].mean():.3f}')
