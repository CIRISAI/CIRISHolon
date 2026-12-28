# every designer's form, read from his own files (nothing copied, nothing changed), laid through score.py
import sys,json; from score import *
F,CW,LAW=forms.FOUR,forms.CROWD,forms.LAW
sys.path.insert(0,R+'hartree'); sys.path.insert(0,R+'sites'); sys.path.insert(0,R+'near'); sys.path.insert(0,R+'kernel')
def contact(tag='rates from the pair, rest free',K=None):
    from push3 import contact as g; p=np.array(json.load(open(R+'hartree/fr5_abs.json'))[tag]); return lambda w:(lambda P:g(P,w,p,K))
def sites(K=2):
    import best; return lambda w:(lambda P:best.energy(P,w,K=K))
def near(key='fives'):
    from near20 import near20; return lambda w:(lambda P:near20(P,w,key=key))
def rounds(K=2,last=1.0):
    if last==1.0: return lambda w:(lambda P:forms.rounds(P,w,K=K))
    return lambda w:(lambda P:(lambda a:a+(last-1.0)*(a-forms.rounds(P,w,K=K-1)))(forms.rounds(P,w,K=K)))
def atoms3(**kw):
    from score_atoms import atoms as g; return lambda w:(lambda P:g(P,w,**kw))
LIST=[('law2','the law\'s two rounds',lambda:rounds(2)),('law3','one seat, three rounds',lambda:rounds(3)),('law3w','one seat, three rounds, the last weighed 1.42',lambda:rounds(3,1.42)),('lawend','one seat, to the end',lambda:rounds(None)),
      ('three','three atoms, to the end (pack)',lambda:atoms3()),('three2','three atoms, two rounds',lambda:atoms3(K=2)),('three2near','three atoms on the seat, two rounds, atoms under 8 to 10 bohr',lambda:atoms3(K=2,oseat=True,lo=8.0,hi=10.0)),
      ('contact','contact form (hartree), to the end',lambda:contact()),('contact3','contact form (hartree), three rounds',lambda:contact(K=3)),
      ('sites2','sites form, two rounds, by the pack\'s rule',lambda:sites(2)),('sitesend','sites form, to the end, by the pack\'s rule',lambda:sites(None)),
      ('near5','near form (twenty products), flat strengths, formed on fours, 5 and 9',lambda:near('fives'))]
if __name__=='__main__':
    import time
    for tag,name,g in LIST:
        if len(sys.argv)>1 and tag not in sys.argv[1:]: continue
        t=time.time(); g=g(); X=all_of(g(F),g(CW)); keep(tag,X); print('\n'+tag+': '+name+', fours at FOUR, crowds at CROWD (%.0f s)'%(time.time()-t)); lines(X); sys.stdout.flush()
    for tag,name,g in (('sites2F','sites form, two rounds, every group at the fours\' strength',lambda:sites(2)),('sitesendF','sites form, to the end, every group at the fours\' strength',lambda:sites(None)),('contactF','contact form, every group at the fours\' strength',lambda:contact()),('law2F','the law\'s two rounds, every group at the fours\' strength',lambda:rounds(2)),('threeF','three atoms, every group at the fours\' strength',lambda:atoms3())):
        if len(sys.argv)>1 and tag not in sys.argv[1:]: continue
        t=time.time(); g=g(); X=all_of(g(F),g(F)); keep(tag,X); print('\n'+tag+': '+name+' (%.0f s)'%(time.time()-t)); lines(X); sys.stdout.flush()
