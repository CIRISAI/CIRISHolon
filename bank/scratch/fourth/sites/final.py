# the last forms: formed on the fours, the crowds of 5 and 9 and the dipoles of pairs and threes; the 17s unseen
import sys,json; from scan5 import *
import warnings; warnings.filterwarnings('ignore')
T2=dict(tO=(2.2,.3,7),tH=(4.1,.3,7)); PU=dict(AO=(2.1,-30,60),AH=(.4,-20,30),rho=(.78,.3,1.6)); HH={'fAHH':(-1.7,-9,9)}; A={'A2':(-.3,-9,9)}; CO={'cO':(.8,.05,1.5)}; out={}
if __name__=='__main__':
    out['five']=joint('five numbers: push',L,{**T2,**PU},sub=4)
    out['seven']=joint('seven numbers: push, H on H, contact',L,{**T2,**PU,**HH,**A},sub=4)
    out['eight']=joint('eight numbers: + the oxygen charge\'s cloud',L,{**T2,**PU,**HH,**A,**CO},sub=4)
    out['ten']=joint('ten numbers: + spread',L,{**T2,**PU,**HH,**A,**CO,**W},sub=4)
    out['seven2']=joint('seven numbers, two rounds for the end',{**L,'K':2},{**T2,**PU,**HH,**A},sub=4)
    json.dump({k:{a:b for a,b in v.items()} for k,v in out.items()},open(HERE+'final.json','w'))
