import itertools
from cfit import *
rg=np.random.default_rng(7); y=T[4]; k=FO['kind']; nm=FO['name']; ok=np.isfinite(FO['second'][:,0]); J=[]
o=groups(D[17].reshape((-1,)+D[17].shape[2:]),F,S7,9)       # nothing more than a check that the pack loads
# the test of speed first, then the same fours in the crowds' functions: from the crowds of 9, water 0 with three others, drawn by the form's size of the four
def fourof(P,t): return value(P[None][:,:,list(t)],F,S7,9,2)[0].mean()
C9=CR['P9']; J2=[]
for i in rg.permutation(len(C9))[:10]:
    ts=[(0,)+t for t in itertools.combinations(range(1,9),3)]; v=np.array([abs(fourof(C9[i],t)) for t in ts]); far=np.array([max(t)>=5 for t in ts]); w=v*far; t=ts[rg.choice(len(ts),p=w/w.sum())]; J2.append(['same',9,int(i),list(map(int,t))]); print(CR['name9'][i],t,round(fourof(C9[i],t),3))
c=[i for i in np.where(ok)[0] if abs(y[i,0])>.12]; w=np.abs(y[c,0]); pick=[]
for g,n in (('path',8),('star',5)):
    q=[i for i in c if k[i]==g]; pick+=list(rg.choice(q,n,replace=False))
J=[['wide',int(pick[0]),0,'solves'],['wide',int(pick[0]),0,'aug-cc-pvtz']]+J2+[['wide',int(i),l,'aug-cc-pvtz'] for i in pick for l in (0,1) if not (i==pick[0] and l==0)]
print([(nm[i],k[i],round(y[i,0],3),round(y[i,1],2)) for i in pick]); json.dump(J,open(HERE+'jobs.json','w')); print(len(J),'solves')
