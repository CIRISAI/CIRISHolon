import json,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; d=np.load(S+'gap/lit/icedens/out/tables/3b.npz'); h,X=d['h'],d['x']; K=4.184
L=[r for k in (1,2,3,4) for r in json.load(open(S+f'pub/out3_{k}.json'))]; L.sort(key=lambda r:r['i']); L=[r for r in L if r['e7'] is not None]
i=np.array([r['i'] for r in L]); e7=np.array([r['e7'] for r in L]); wd=np.array([r['words'] for r in L]); p=np.array([r['p'] for r in L]); x=np.array([r['x'] for r in L]); pub=h[i,1]*K; x0=X[i]
O=x0[:,[0,3,6]]; r=np.stack([np.linalg.norm(O[:,a]-O[:,b],axis=1) for a,b in ((0,1),(0,2),(1,2))],1); s=np.sort(r,1)
lin=(p[:,:,:3]*x).sum((1,2)); quad=0.5*(p[:,:,3:]*x**2).sum((1,2)); rigid=e7-wd; mine=rigid+lin+quad
# the kind of a chain: how many hydrogens the middle water gives to the other two
mid=np.argmax(np.stack([-(r[:,0]+r[:,1]),-(r[:,0]+r[:,2]),-(r[:,1]+r[:,2])],1),1)
def gives(o,t):   # does water o give a hydrogen to water t (O-H..O angle under 25 at the giver)
    n=np.arange(len(L)); u=x0[n,3*t]-x0[n,3*o]; u/=np.linalg.norm(u,axis=1)[:,None]; best=np.full(len(L),180.)
    for a in (1,2):
        v=x0[n,3*o+a]-x0[n,3*o]; v/=np.linalg.norm(v,axis=1)[:,None]; best=np.minimum(best,np.degrees(np.arccos(np.clip((u*v).sum(1),-1,1))))
    return best<30
j=(mid+1)%3; k=(mid+2)%3; gj,gk,tj,tk=gives(mid,j),gives(mid,k),gives(j,mid),gives(k,mid)
kind=np.where(gj&gk,'gives two',np.where(tj&tk,'takes two',np.where((gj&tk)|(gk&tj),'gives one, takes one','other')))
if __name__=='__main__':
    off=mine-pub; print(len(L),'triples: rms',off.std().round(3),'mean',off.mean().round(3),'published rms',pub.std().round(3)); print('linear part rms',lin.std().round(3),'square rms',quad.std().round(3))
    ice=(s[:,0]>2.6)&(s[:,1]<3.05)&(s[:,2]>4.1)&(s[:,2]<4.9)
    for name,m0 in (('ice-like',ice),('least side under 2.6',s[:,0]<2.6),('rings: all sides under 3.2',s[:,2]<3.2),('the rest',~ice&(s[:,0]>=2.6)&(s[:,2]>=3.2))):
        for kd in ('gives one, takes one','gives two','takes two','other'):
            m=m0&(kind==kd)
            if m.sum()<10: continue
            w=off[m]; q=np.polyfit(np.log(s[m,0]*s[m,1])*1.5,w,1) if m.sum()>30 else [0]
            print(f'{name:28s} {kd:22s} {m.sum():5d} published {pub[m].mean():7.3f} (sd {pub[m].std():.2f}) law 7 less published {w.mean():7.3f} +- {w.std()/m.sum()**.5:.3f} sd {w.std():.3f} slope in ln V {q[0]:.2f} | linear {lin[m].mean():.3f} square {quad[m].mean():.3f}')
