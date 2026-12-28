# the 184 crowds of 9 solved after the pack was made: no form's numbers and no designer's choice saw them (the near designer read 89 of them after his form was fixed)
from forms_all import *
z=np.load(HERE+'fresh.npz'); s=z['new9']; P9=z['P9'][s]; Y9=es(z['past9'][s]); N9=z['name9'][s]
def line(tag,X):
    x=es(X); o='%-10s'%tag
    for ph in PH+('all',):
        t=(N9==ph)|(ph=='all'); d=(Y9-x)[t]; k=t.sum()**.5; o+=' %s(%d) %+.3f+-%.3f|%+.2f+-%.2f (%.3f|%.2f)'%(ph[:3]+ph[-3:],t.sum(),d[:,0].mean(),d[:,0].std(ddof=1)/k,d[:,1].mean(),d[:,1].std(ddof=1)/k,*rms(d))
    print(o,flush=True)
if __name__=='__main__':
    print('solved',*('%s %+.3f|%+.2f (%.3f|%.2f)'%(ph,*Y9[N9==ph].mean(0),*rms(Y9[N9==ph])) for ph in PH))
    out={}
    for tag,name,g in LIST: g=g(); X=sets(g(CW),P9); out[tag]=X; line(tag,X)
    print('every water at the fours\' strength')
    for tag,g in (('law2F',rounds(2)),('threeF',atoms3()),('contactF',contact()),('sites2F',sites(2)),('sitesendF',sites(None))): X=sets(g(F),P9); out[tag]=X; line(tag,X)
    np.savez(HERE+'x9new.npz',**out)
