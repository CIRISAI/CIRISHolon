# THE FORM: the rounds to the end (one dipole a water on its seat, softened at 3.8 bohr) and twenty products of what a water gathers.
#   near20(P, w)          kJ/mol of (k,m,3,3), flat strengths w (forms.FOUR, CROWD, LAW): for forms.table
#   form(P, S, c)         the same with each water's own strengths S (k,m,4)
# numbers_os.npz holds the numbers (formed at each water's own strengths in its set's functions), numbers_flatend.npz the same twenty formed at flat strengths.
import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near5 import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; FAMS=('middle','bonds','selfs','touch')
def load(tag='os',key='all'): z=np.load(D+f'numbers_{tag}.npz'); return [str(n) for n in z['names']],z[key]
def parts(P,S,names):           # (k, 2+n): two rounds, to the end, the products
    N,X=law(P,S,1.0,FAMS,'me'); return np.concatenate([X[:,[N.index('middle|r1')]]*0+gatherE2(P,S)[:,None],X[:,:1],X[:,[N.index(n) for n in names]]],1)
def gatherE2(P,S): return gatherS(P,S)['e2']
def form(P,S,names,c): N,X=law(P,S,1.0,FAMS,'me'); return X[:,0]+X[:,[N.index(n) for n in names]]@c
def near20(P,w,tag='flatend',key='all'): n,c=load(tag,key); return np.concatenate([form(P[a:a+3000],flatS(w,P[a:a+3000]),n,c) for a in range(0,len(P),3000)])
if __name__=='__main__':
    what=sys.argv[1]
    if what=='score':
        for key in ('fives','all'): print('the twenty at flat strengths, formed on','fours and crowds of 5 and 9 (17 unseen)' if key=='fives' else 'everything (these lines are what it was formed on)'); forms.table(lambda P:near20(P,forms.FOUR,key=key),lambda P:near20(P,forms.CROWD,key=key))
