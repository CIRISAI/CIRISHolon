# question 4: classical forms fitted to the engine's own answer (KAPPA = 0: Coulomb alone; 0.7: with the push) at the engine's strengths; formed on fours and crowds of 5, judged on 17
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *; import fit as ft; from fit import *; from push3 import *; import json
kap=float(sys.argv[1]); q=forms.fours(); z=forms.crowds(); R={}
for kd in ('star','drawn'): R.update({i:v['four'] for i,v in rows2('own',kd).get(kap,{}).items()})
if kap==0: R.update({i:r['four'] for i,r in rows('own','star').items()})
I=np.array(sorted(R)); R5=rows2('own','5')[kap]; ix={int(i):k for k,i in enumerate(z['i5'])}; J=[i for i in R5 if i in ix][:60]; K=[ix[i] for i in J]
d=dict(four=(Groups(q['P'][I],'four'),np.array([R[i] for i in I])),five=(Groups(z['P5'][K],'past'),np.array([R5[i]['past'] for i in J]),z['name5'][K])); print('fours',len(I),'crowds of 5',len(K))
S={i:r['past'] for i,r in rows('own','17').items()} if kap==0 else {i:v['past'] for i,v in rows2('own','17')[kap].items()}; ix={int(i):k for k,i in enumerate(z['i17'])}; L=[i for i in S if i in ix]; KK=[ix[i] for i in L]; Y17=np.array([S[i] for i in L]); n17=z['name17'][KK]; G17=[Groups(z['P17'][k:k+1],'past') for k in KK]
ft.resid=lambda d,f4,fc,**k:np.concatenate([x for key,s in (('four',0.03),('five',0.05)) for r in [es(d[key][1])-es(d[key][0](f4))] for x in (r[:,0]/s,r[:,1]/(4*s))])
OWNFOUR=forms.FOUR.copy(); forms.FOUR.update(OWN); forms.CROWD.update(OWN)
atoms8=lambda P,w,p:three(P,w,p)
one5=lambda P,w,p:contact(P,w,[p[0],p[1],p[2],p[3],0,1,0,1,0,1,0])
for tag,g,p0,free,lo,hi in (('one seat, softened',one5,[0.5,0.5,1.5,2.5],[0,1,2,3],[-0.3,0.1,0.02,0.02],[1.2,0.9,4,7]),('one seat with contacts',contact,[0.55,0.46,1.5,3.0,0.005,1.0,0.0,1.3,0.002,1.0,0.0],[0,1,2,3,4,5,6,7,8,9,10],[-0.3,0.1,0.02,0.05,-0.08,0.5,-0.08,0.5,-0.1,0.5,-0.1],[1.2,0.9,4,7,0.08,3.0,0.08,3.0,0.1,3.0,0.1])):
    print(tag,end=' ',flush=True); a,c=fit(g,p0,free,d,lo=lo,hi=hi); f=lambda P:g(P,OWN,a); 
    line('  fours',d['four'][1],d['four'][0](f)); line('  crowds of 5',d['five'][1],d['five'][0](f)); X=np.concatenate([h(f) for h in G17])
    for ph in ('liq300','liq260','ice240'): m=n17==ph; line('  crowds of 17 '+ph,Y17[m],X[m]) if m.sum()>2 else 0
    sys.stdout.flush()
