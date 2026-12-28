# the 840 star and path fours stand in wider functions than the rest: the form made with and without them, and with them laid down to the crowds' functions by a factor
import sys; import cfit; from cfit import *
B={'aL':.224,'aT':.075}; dr=FO['kind']=='drawn'; keep4=T[4].copy(); W0=W4.copy()
def use(mask,scale=1.0):
    cfit.T[4]=keep4.copy(); cfit.T[4][~dr]*=scale; w=W0.copy(); w[~mask]=0; cfit.W4=w
def tell(d,K=2):
    f=es(value(D[4],F,d,9,K)); b=lambda y,x:'%.3f|%.3f'%tuple((y*x).sum(0)/(x*x).sum(0)); o=' solved over form: drawn '+b(keep4[dr],f[dr])+', star '+b(keep4[FO['kind']=='star'],f[FO['kind']=='star'])+', path '+b(keep4[FO['kind']=='path'],f[FO['kind']=='path'])
    for n in (5,9,17): g=es(value(D[n],F,d,9,K)); o+=', %d %s'%(n,b(T[n],g))
    print('     ',o)
for tag,m,s in (('all fours as in the pack',np.ones(len(dr),bool),1.),('the drawn alone (one set of functions)',dr,1.),('all, the 840 laid down by 1.035',np.ones(len(dr),bool),1/1.035)):
    use(m,s); d,f=go(tag,B,FREE7,sub=3); tell(d); 
    if s==1. and not m.all(): full(f)
use(dr); d,f=go('the drawn alone, to the end',B,FREE7,sub=3,K=None); tell(d,None)
use(dr); d,f=go('the drawn alone, spread of the bending free',{},{**FREE7,'aL':(.224,.02,.6),'aT':(.075,-.1,.3)},sub=3); tell(d)
use(dr); d,f=go('the drawn and the crowds of 5 alone',B,FREE7,sub=3,parts=(4,5)); tell(d); full(f)
