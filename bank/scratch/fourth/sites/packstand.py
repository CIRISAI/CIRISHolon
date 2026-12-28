# the two standing forms as the pack lays them (fours at FOUR, crowds at CROWD) on the present data, through field.c; and the charges of the form in numbers
import json; from last import *
from forms import arm,s_,c_
for nm,w in (('FOUR',FOUR),('CROWD',CROWD)):
    q=2.485/(2*(arm*s_)**2); a=w['mu']-2*q*arm*c_; b=1.396-2*q*(arm*c_)**2; z=b/a; al=np.array(w['al']); print(nm,'arm %.5f sin %.5f cos %.5f qH %.4f seat z %.4f qM %.4f qO %.4f mean bending %.4f'%(arm,s_,c_,q,z,a/z,-a/z-2*q,al.mean()))
two=dict(mu=np.array([FOUR['mu'],CROWD['mu']]),al=np.array([FOUR['al'],CROWD['al']])); KN.WT=two
for n in (5,9,17): FT.TY[n][:]=1
r2=np.zeros(NO); r2[3]=1; e=np.zeros(NO); e[0]=1
print('two rounds, pack rule'); lines(lambda p:(one(two),r2)); print('three atoms, pack rule'); lines(lambda p:(three(two),e))
