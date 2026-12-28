# which of the two needs the longer reach: the charges' field read at the atoms, or the dipoles' pulls between atoms
from cfit import *
B={'aL':.224,'aT':.075}; INF=dict(lo=40,hi=50)
go('no cut',B,FREE7)
go('field cut at 5.5 to 7, pulls uncut',{**B,'lo':5.5,'hi':7,'tlo':40,'thi':50},{**FREE7})
go('field cut at 5.5 to 7 with its slope past it, pulls uncut',{**B,'lo':5.5,'hi':7,'tlo':40,'thi':50,'slope':1},{**FREE7})
go('field uncut, pulls cut at 5.5 to 7, far seat free',{**B,'lo':40,'hi':50,'tlo':5.5,'thi':7},{**FREE7,'sd':(.3,-.2,1.2)})
go('field with slope past 5.5 to 7, pulls cut at 5.5 to 7, far seat free',{**B,'lo':5.5,'hi':7,'slope':1},{**FREE7,'sd':(.3,-.2,1.2)})
go('field with slope past 5.5 to 7, pulls cut at 7 to 9, far seat free',{**B,'lo':5.5,'hi':7,'tlo':7,'thi':9,'slope':1},{**FREE7,'sd':(.3,-.2,1.2)})
go('field with slope past 5.5 to 7, pulls cut at 8 to 10, far seat free',{**B,'lo':5.5,'hi':7,'tlo':8,'thi':10,'slope':1},{**FREE7,'sd':(.3,-.2,1.2)})
