import numpy as np,itertools,fld; from fld import *
# the crowds of 5 taken apart by the three-atom form: their four sets of four, and the five at once; at the crowd's strength and at each water's own
P=CR['P5']; nm=CR['name5']; Y=es(CR['past5'])
W5=dict(mu=np.array([0.7992,0.8069]),al=np.array([[8.95,7.535,8.166],[8.662,7.178,7.77]])); ty=np.zeros((len(P)*2,5),np.int32); ty[:,1:]=1
def parts(M,ty):
    a=groups(P.reshape(-1,5,3,3),M,ty)[:,0].reshape(-1,2); f=0
    for t in itertools.combinations(range(1,5),3): i=[0,*t]; f=f+groups(P[:,:,i].reshape(-1,4,3,3),M,None if ty is None else ty[:,i])[:,0].reshape(-1,2)
    return es(a),es(f)
for tag,M,t in (('three atoms, crowd strength',three(CROWD),None),('three atoms, four strength',three(FOUR),None),('three atoms, own strengths',three(W5),ty),('two rounds... to the end, own',one(W5),ty)):
    a,f=parts(M,t)
    for p in ('liq300','liq260','ice240'): s=nm==p; print('%-30s %s solved %+.3f | %+.2f, form %+.3f | %+.2f, of it sets of four %+.3f | %+.2f, five at once %+.3f | %+.2f'%((tag,p)+tuple(Y[s].mean(0))+tuple(a[s].mean(0))+tuple(f[s].mean(0))+tuple((a-f)[s].mean(0))))
q=FO
for k in ('star',):
    for p in ('ice240','liq300','rest'):
        s=(q['kind']==k)&(q['name']==p); y=es(q['four'][s]); x=es(groups(q['P'][s].reshape(-1,4,3,3),three(FOUR))[:,0].reshape(-1,2)); print('stars',p,s.sum(),'solved mean %+.4f | %+.3f, form %+.4f | %+.3f'%(*y.mean(0),*x.mean(0)),'second order adds %+.4f | %+.3f'%tuple(es(q['second'][s]).mean(0)))
