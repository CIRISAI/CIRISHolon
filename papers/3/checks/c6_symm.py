# Which of the 384 maps k -> D k + pi t (D signed permutation, t in {0,1}^3) leave the beat's half-trace invariant.
import numpy as np, itertools
def s_of(k):
    c=np.cos(k); sn=np.sin(k); p=c.prod(); e1=c.sum(); e2=c[0]*c[1]+c[0]*c[2]+c[1]*c[2]
    return p**3-p*(1-p)*(e1+e2)+sn.prod()*(1-p)**2
rng=np.random.default_rng(7); K=rng.uniform(-np.pi,np.pi,(40,3)); n=0; kinds=set()
for perm in itertools.permutations(range(3)):
    for sg in itertools.product([1,-1],repeat=3):
        for t in itertools.product([0,1],repeat=3):
            ok=all(abs(s_of(np.array(sg)*k[list(perm)]+np.pi*np.array(t))-s_of(k))<1e-12 for k in K)
            if ok: n+=1; kinds.add((np.prod(sg),t))
print('invariant maps:',n,'(sign product, shift) kinds:',kinds)
