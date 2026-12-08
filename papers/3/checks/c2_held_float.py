# Held modes of the diagonal read on the 32-lattice, floating point, independent of the Rust.
import numpy as np, itertools
SUBS=[(0,1),(1,1),(2,2),(1,1),(0,1),(1,1),(2,1),(0,2),(2,1),(1,1),(2,1),(0,1),(1,2),(0,1),(2,1)]
L=32
m=np.array(list(itertools.product(range(L),repeat=3)))
k=2*np.pi*m/L
N=len(k)
def qmul(a,b):
    a0,a1,a2,a3=a.T; b0,b1,b2,b3=b.T
    return np.stack([a0*b0-a1*b1-a2*b2-a3*b3,a0*b1+a1*b0+a2*b3-a3*b2,a0*b2+a2*b0+a3*b1-a1*b3,a0*b3+a3*b0+a1*b2-a2*b1],axis=1)
def T(s):
    a,n=SUBS[s]; th=n*k[:,a]/2
    q=np.zeros((N,4)); q[:,0]=np.cos(th); q[:,1+a]=np.sin(th); return q
Ts=[T(s) for s in range(15)]
d=np.ones(3)/np.sqrt(3)
held=np.zeros((N,15),bool); minsin=np.full(15,9.0)
for p in range(15):
    acc=np.tile([1.0,0,0,0],(N,1))
    for j in range(15): acc=qmul(Ts[(p+j)%15],acc)
    v=acc[:,1:]; vn=np.linalg.norm(v,axis=1)
    ok=vn>1e-12
    st=np.linalg.norm(np.cross(v,d),axis=1)/np.where(ok,vn,1)
    held[:,p]=ok&(st<1e-9)
    # gap: the smallest sin theta among the modes not held
    minsin[p]=st[ok&~held[:,p]].min()
any_=held.any(1)
print('per place counts:',held.sum(0).tolist())
print('distinct held modes:',any_.sum())
print('smallest sin theta among non-held, per place:',['%.2e'%x for x in minsin])
idx=np.where(any_)[0]
print('all on the 2pi/8 grid:',bool(np.all(m[idx]%4==0)))
np.save('held32.npy',np.stack([m[idx][:,0],m[idx][:,1],m[idx][:,2]],1)); np.save('held32_places.npy',held[idx])
