# the classical form at the engine's own strengths beside the engine's answer with the push, on the same crowds: is the offset the form's?
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *; from push3 import *; import json
p=list(json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree/fr5_abs.json')).values())[-1]; z=forms.crowds()
for n in (17,5):
    R=rows2('own',str(n))[0.7]; ix={int(i):k for k,i in enumerate(z[f'i{n}'])}; I=list(R); K=[ix[i] for i in I]; nm=z[f'name{n}'][K]; X=np.array([R[i]['past'] for i in I]); f=lambda g:np.array([[forms.past(z[f'P{n}'][k][a],g) for a in (0,1)] for k in K])
    for tag,g in (('contact form',lambda q:contact(q,OWN,p)),('two rounds',lambda q:forms.rounds(q,OWN)),('three atoms',lambda q:forms.atoms(q,OWN))):
        B=f(g)
        for ph in ('liq300','liq260','ice240'):
            m=nm==ph; line(f'{n} engine on {tag} {ph}',X[m],B[m])
