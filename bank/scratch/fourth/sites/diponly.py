# formed on the dipoles of 103 pairs and 51 threes alone (no energy of any four or crowd seen), judged on all of them
from scan5 import *; import dipfit as DF
P5=dict(tO=(2.96,.3,7),tH=(3.9,.3,7),AO=(1.9,-30,60),AH=(.4,-20,30),rho=(.75,.3,1.6))
D=DF.go('five numbers on dipoles alone',L,P5); see('judged on energies',D)
D=DF.go('seven numbers on dipoles alone',L,{**P5,'fAHH':(-1,-9,9),'A2':(-.2,-9,9)}); see('judged on energies',D)
