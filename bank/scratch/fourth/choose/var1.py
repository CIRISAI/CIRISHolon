# cheaper kin of the sites form: atoms between near waters alone with the law's seat past them; one dipole with the atoms' shares held (tied)
from cfit import *
B={'aL':.224,'aT':.075}
print('--- the numbers as formed for all distances, only cut'); d0,f=go('seven numbers, no cut',B,FREE7)
for lo,hi in ((9,11),(8,10),(7,9),(6,8)):
    d={**d0,'lo':lo,'hi':hi}; go('atoms under %g to %g, seat past them, not formed anew'%(lo,hi),d,{})
for sd in (0.3,0.4):
    d={**d0,'lo':8,'hi':10,'sd':sd}; go('the same under 8 to 10, the far dipole on %.1f'%sd,d,{})
print('--- formed anew at each cut')
for lo,hi in ((8,10),(7,9),(6,8)): go('atoms under %g to %g, formed anew'%(lo,hi),{**B,'lo':lo,'hi':hi},FREE7)
print('--- tied: one dipole a water, its shares on O H H held')
go('tied, all distances',B,FREE7,mode=3); go('tied, spread free',{},{**FREE7,'aL':(.224,.02,.6),'aT':(.075,-.1,.3)},mode=3); go('tied, atoms under 8 to 10',{**B,'lo':8,'hi':10},FREE7,mode=3)
go('three, spread free, all distances',{},{**FREE7,'aL':(.224,.02,.6),'aT':(.075,-.1,.3)})
