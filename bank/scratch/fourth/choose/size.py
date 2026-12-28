# the mean of what is summed, by size and phase, and the form's rounds
from cfit import *
B={'aL':.224,'aT':.075}; d=dict(S7)
for n in (5,9,17):
    o=es(groups(D[n].reshape((-1,)+D[n].shape[2:]),F,d,9,True)[:,:12].reshape(len(D[n]),2,12).transpose(2,0,1).reshape(12*len(D[n]),2)).reshape(12,len(D[n]),2)
    c=np.array((-12.7,-.04,-5.4))
    for ph in PH:
        s=NM[n]==ph; q=lambda v:'%+.2f|%+.2f'%tuple(v[s].mean(0))
        print(n,ph,'solved',q(T[n]),' none',q(o[0]),' one',q(o[1]-o[0]),' two',q(o[2]-o[1]),' three',q(o[3]-o[2]),' four',q(o[4]-o[3]),' rest',q(o[5]-o[4]),' cubic after two',q(np.tensordot(c,o[6:9],1)),' cubic end',q(np.tensordot(c,o[9:12],1)))
