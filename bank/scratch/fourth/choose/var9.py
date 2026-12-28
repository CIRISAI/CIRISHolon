# the chosen kind of form made cheaper: reach of the atoms, simpler hydrogens, fewer rounds
from mixed0 import *
v7=json.load(open(HERE+'var7.json')); hh=v7['HH7']; B={'aL':.224,'aT':.075,'A2':1e-6}; FH={k:(hh[k],-3e7 if k=='fHH' else FREE7.get(k,(0,-9,9))[1],3e7 if k=='fHH' else FREE7.get(k,(0,-9,9))[2]) for k in ('tO','tH','AO','AH','rho','fAHH','fHH')}
print('=== numbers as formed for all distances; the atoms under a cut, the law\'s seat past it')
for lo,hi in ((10,12),(9,11),(8,10),(7,9)): d,f=go('atoms under %g to %g, not formed anew'%(lo,hi),{**hh,'lo':lo,'hi':hi},{},sub=3)
print('=== formed anew')
R_={}
for lo,hi in ((9,11),(8,10),(7,9)):
    d,f=go('atoms under %g to %g, seat .4988 past them (7)'%(lo,hi),{**B,'lo':lo,'hi':hi},FH,sub=3); R_['cut%g'%lo]=d
for lo,hi in ((8,10),(7,9)):
    d,f=go('atoms under %g to %g, field with its slope past them, dipole\'s far seat free (8)'%(lo,hi),{**B,'lo':lo,'hi':hi,'slope':1},{**FH,'sd':(.5,-.2,1.2)},sub=3); R_['slope%g'%lo]=d; full(f)
d,f=go('field\'s atoms under 5.5 to 7 with slope past, pulls uncut (7)',{**B,'lo':5.5,'hi':7,'tlo':40,'thi':50,'slope':1},FH,sub=3); R_['fieldcut']=d
print('=== simpler hydrogens')
d,f=go('hydrogens answer along the arm alone (aT nought), aL .224 (7)',{**B,'aT':0.},FH,sub=3); R_['arm']=d
d,f=go('the same, aL free (8)',{**B,'aT':0.},{**FH,'aL':(.224,.02,.6)},sub=3); R_['armfree']=d; full(f)
d,f=go('hydrogens answer alike every way (aL = aT = .125) (7)',{**B,'aL':.125,'aT':.125},FH,sub=3)
print('=== one round (three-body and four-body pulls of the first answer only), and the end')
d,f=go('one round (7)',B,FH,sub=3,K=1); 
json.dump(R_,open(HERE+'var9.json','w'),indent=1)
