# what is asked at second order: mean field + second order on the 840 fours, the 360 fives and the 220 nines, against the law's two rounds at the law's strengths and the sites form at several strengths
from cfit import *
S5=es(z['second5']); P5=z['P5']; M5=es(z['past5']); N5=z['name5']; S9=es(z['second9']); s4=es(FO['second']); ok4=np.isfinite(s4[:,0]); ok5=np.isfinite(S5[:,0]); ok9=np.isfinite(S9[:,0])
LV={'fours\'':forms.FOUR,'crowds\'':forms.CROWD,'second order\'s own in the fours\'':dict(mu=.7614,al=(9.1495,8.9058,8.836)),'law\'s':forms.LAW}
G={4:(D[4][ok4],T[4][ok4],s4[ok4],FO['kind'][ok4]),5:(P5[ok5],M5[ok5],S5[ok5],N5[ok5]),9:(P9[ok9],Y9[ok9],S9[ok9],N9[ok9])}
if __name__=='__main__':
    m=lambda v:'%+.3f+-%.3f|%+.2f+-%.2f'%tuple(np.array([v.mean(0),v.std(0,ddof=1)/len(v)**.5]).T.ravel())
    b=lambda y,x:'%.3f|%.3f'%tuple((y*x).sum(0)/(x*x).sum(0))
    for n in (4,5,9):
        P,M,S,N=G[n]; print('--- sets of %d with second order: %d; second order over mean field by the slope through nought: %s'%(n,len(P),b(S,M)))
        for g in (('star','path') if n==4 else PH): s=N==g; print('   ',g,'mean field',m(M[s]),' second order adds',m(S[s]),' factor %s'%b(S[s],M[s]))
        for w,W in LV.items():
            for t,f in (('two rounds',value(P,W,{},1,2,(0,0,0))),('sites form (fours\' numbers)',value(P,W,S7,9,2))):
                f=es(f); Yt=M+S; print('    at %s strengths, %s: solved over form %s; left %.3f|%.3f of %.3f|%.3f;'%(w,t,b(Yt,f),*rms(Yt-f),*rms(Yt)),' '.join('%s %s'%(g,m((Yt-f)[N==g])) for g in (() if n==4 else PH)))
