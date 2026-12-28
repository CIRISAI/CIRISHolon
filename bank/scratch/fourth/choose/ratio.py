# the factor the solves ask of each form (solved over it, by least squares and by total least squares' bracket), on fours, 5, 9 (pack and new), 17, under the two rules of strengths
from score import *
z=np.load(HERE+'fresh.npz'); s=z['new9']; Y9=es(z['past9'][s]); N9=z['name9'][s]; x9=np.load(HERE+'x9new.npz')
def f(x,y): return '%.2f|%.2f'%tuple((x*y).sum(0)/(x*x).sum(0))+' to '+'%.2f|%.2f'%tuple((y*y).sum(0)/(x*y).sum(0))
for tag in ('law2','law2F','three','threeF','contact','contactF','sites2','sites2F','sitesend','sitesendF','near5'):
    X=take(tag); d=FO['kind']=='drawn'; o='%-9s fours %s'%(tag,f(es(X[4])[d],es(Y[4])[d]))
    for n in (5,9,17): o+=' ; %d %s'%(n,f(es(X[n]),es(Y[n])))
    o+=' ; new 9 %s'%f(es(x9[tag]),Y9)+' '+' '.join(ph[:3]+ph[-3:]+' '+f(es(x9[tag])[N9==ph],Y9[N9==ph]) for ph in PH); print(o)
