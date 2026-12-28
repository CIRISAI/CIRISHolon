# the last fitted form as it stands: to the end, and cut after one, two, three rounds; and the parts of the 17s' mean
from fit import *; from push3 import *
import json
a=json.load(open('fr5_abs.json')); p=list(a.values())[-1]; z=forms.crowds(); rng=np.random.default_rng(0); 
I=np.sort(np.concatenate([rng.permutation(np.flatnonzero(z['name17']==ph))[:14] for ph in ('liq300','liq260','ice240')])); G=[Groups(z['P17'][i:i+1],'past') for i in I]; Y=es(z['past17'][I]); nm=z['name17'][I]
X={K:es(np.concatenate([g(lambda P:contact(P,forms.CROWD,p,K=K)) for g in G])) for K in (0,1,2,3,None)}
for K in X:
    print('rounds',K,' '.join('%s %+.3f | %+.2f (left %+.3f | %+.2f);'%(ph,*X[K][nm==ph].mean(0),*(Y-X[K])[nm==ph].mean(0)) for ph in ('liq300','liq260','ice240')))
