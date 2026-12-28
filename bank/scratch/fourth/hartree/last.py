import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *; from push3 import *; import json,time
z=forms.crowds(); q=forms.fours()
# one factor read on the fours alone (stars and drawn), then laid on the crowds it never saw
R={}
for kd in ('star','drawn'): R.update({i:v['four'] for i,v in rows2('own',kd)[0.7].items()})
I=list(R); y,x=es(q['four'][I]),es(np.array([R[i] for i in I])); w=np.array([1,0.25]); F=(x*y*w).sum()/(x*x*w).sum(); rng=np.random.default_rng(0); B=[(lambda k:(x[k]*y[k]*w).sum()/(x[k]*x[k]*w).sum())(rng.integers(0,len(I),len(I))) for _ in range(300)]; print('factor on the engine with push 0.7 read on',len(I),'fours: %.3f +- %.3f'%(F,np.std(B)),'; fours size %.4f | %.3f left %.4f | %.3f'%(*np.sqrt((y**2).mean(0)),*np.sqrt(((y-F*x)**2).mean(0))))
p=json.load(open('fr5_abs.json'))['rates from the pair, rest free']; print('contact form numbers',np.round(p,4).tolist())
for n in (5,9,17):
    R=rows2('own',str(n))[0.7]; ix={int(i):k for k,i in enumerate(z[f'i{n}'])}; I=[i for i in R if i in ix]; K=[ix[i] for i in I]; nm=z[f'name{n}'][K]; X=np.array([R[i]['past'] for i in I]); Y=z[f'past{n}'][K]
    for ph in ('liq300','liq260','ice240'): m=nm==ph; line(f'{n} {ph} engine x {F:.2f}',Y[m],F*X[m])
    if n==17:
        for tag,g in (('contact',lambda s:(lambda P:contact(P,s,p))),('two rounds',lambda s:(lambda P:forms.rounds(P,s))),('three atoms',lambda s:(lambda P:forms.atoms(P,s)))):
            A=np.array([[forms.past(z['P17'][k][a],g(forms.CROWD)) for a in (0,1)] for k in K])
            for ph in ('liq300','liq260','ice240'): m=nm==ph; line(f'same crowds {ph} {tag}',Y[m],A[m])
S={}
for tag,g in (('contact',lambda P:contact(P,forms.LAW,p)),('contact, 3 rounds',lambda P:contact(P,forms.LAW,p,K=3)),('two rounds',lambda P:forms.rounds(P,forms.LAW))): S[tag]=es(np.array([[forms.past(z['P17'][k][a],g) for a in (0,1)] for k in range(len(z['P17']))]))
for ph in ('liq300','liq260','ice240'):
    m=z['name17']==ph; d=S['contact'][m]-S['two rounds'][m]; e=S['contact, 3 rounds'][m]-S['two rounds'][m]; print('at the law\'s strengths, crowds of 17',ph,'contact less two rounds %+.3f +- %.3f | %+.2f +- %.2f a crowd (a quarter of it a molecule); cut after 3 rounds %+.3f | %+.2f'%(d[:,0].mean(),d[:,0].std()/m.sum()**.5,d[:,1].mean(),d[:,1].std()/m.sum()**.5,*e.mean(0)))
P=np.repeat(z['P17'][0][:1],64,0)
for tag,g in (('two rounds',lambda:forms.rounds(P,forms.LAW)),('contact to the end',lambda:contact(P,forms.LAW,p)),('contact, 3 rounds',lambda:contact(P,forms.LAW,p,K=3)),('three atoms',lambda:forms.atoms(P,forms.LAW))):
    g(); t=time.time(); [g() for _ in range(4)]; print('time for 64 crowds of 17',tag,round((time.time()-t)/4*1000),'ms')
