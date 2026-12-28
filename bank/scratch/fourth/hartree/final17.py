# every crowd of 17 with the engine's answer with the push: beside the solves, as it is and by the fours' factor 1.22; the contact form and the two rounds on the same crowds
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *
z=forms.crowds(); R=rows2('own','17')[0.7]; ix={int(i):k for k,i in enumerate(z['i17'])}; I=[i for i in R if i in ix]; K=[ix[i] for i in I]; nm=z['name17'][K]; X=np.array([R[i]['past'] for i in I]); Y=z['past17'][K]
for F in (1.0,1.22):
    for ph in ('liq300','liq260','ice240'): m=nm==ph; line(f'17 {ph} engine x {F}',Y[m],F*X[m])
