import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *
from push2 import *
name=sys.argv[1] if len(sys.argv)>1 else 'own'
z=forms.crowds()
for n in (17,9,5):
    R=rows2(name,str(n)); ix={int(i):k for k,i in enumerate(z[f'i{n}'])}
    for k in sorted(R):
        I=[i for i in R[k] if i in ix]; 
        if len(I)<4: continue
        K=[ix[i] for i in I]; Y=z[f'past{n}'][K]; X=np.array([R[k][i]['past'] for i in I]); nm=z[f'name{n}'][K]; Pn=z[f'P{n}'][K]
        # from the engine's own strengths to the crowd's by the ratio of a classical form at the two strengths (one number a phase would be noisy: a single slope of form(CROWD) on form(own))
        w=OWN if name=='own' else AUG; f=lambda w,p: np.array([[forms.past(x[a],lambda q:forms.rounds(q,w)) for a in (0,1)] for x in Pn]); A,B=f(w,0),f(forms.CROWD,0); s=(A*B).sum()/(A*A).sum()
        print(f'--- crowds of {n}, push {k}: strengths raise it by',round(s,4)); 
        for ph in ('liq300','liq260','ice240','all'):
            m=nm==ph if ph!='all' else np.ones(len(nm),bool)
            if m.sum()>2: line(f'{ph} raised',Y[m],s*X[m])
