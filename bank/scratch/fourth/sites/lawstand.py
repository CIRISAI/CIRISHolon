import numpy as np,fld; from fld import *
FO=np.load(HERE+'data/fours.npz'); s=np.isfinite(FO['second']).all(1); P=FO['P'][s].reshape(-1,4,3,3); y=FO['four'][s]; y2=y+FO['second'][s]; k=FO['kind'][s]
for nm,f in (('two rounds',lambda w:groups(P,one(w),more=1)[:,3]),('one seat, the end',lambda w:groups(P,one(w))[:,0]),('three atoms',lambda w:groups(P,three(w))[:,0])):
    a=f(FOUR).reshape(-1,2)
    for t,w in (('fours',FOUR),('law',LAW),('pack crowd',CROWD)): b=f(w).reshape(-1,2); print('%-18s at %-10s: over itself at the fours\' %.3f; with second order solved over form %.3f | %.3f, left %.4f | %.3f; mean field alone over form %.3f'%(nm,t,(a*b).sum()/(a*a).sum(),*((es(y2)*es(b)).sum(0)/(es(b)**2).sum(0)),*np.sqrt(((es(y2)-es(b))**2).mean(0)),(y*b).sum()/(b*b).sum()))
