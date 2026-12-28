# the far form past the cut: where its dipole sits, where its charge sits
from cfit import *
B={'aL':.224,'aT':.075}
for lo,hi in ((8,10),(7,9),(6,8),(5.5,7)):
    print('--- atoms under %g to %g'%(lo,hi))
    go('dipole\'s far seat free, formed anew',{**B,'lo':lo,'hi':hi},{**FREE7,'sd':(.5,-.2,1.2)}); go('both far seats free',{**B,'lo':lo,'hi':hi},{**FREE7,'sd':(.5,-.2,1.2),'sc':(.5,0.,.9)}); 
print('--- one seat for both, free, under 7 to 9')
def both(v): return {**B,'lo':7,'hi':9,'sd':v,'sc':v}
for v in (.4,.6,.7): go('one far seat at %.1f, formed anew'%v,both(v),FREE7)
