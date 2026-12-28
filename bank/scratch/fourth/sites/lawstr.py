# laid at the law's strengths: what the form gives past its value at the solves' strengths, beside what second order adds to the solved fours
import knobs as KN, fit as FT; from knobs import *
import gen as GG
def withw(w,D):
    old=KN.WT; KN.WT=dict(mu=np.array([w['mu']]),al=np.array([w['al']])); r=KN.full(D); KN.WT=old; return r
def ratio(D,ws):
    s=np.isfinite(FO['second']).all(1); P=FO['P'][s]; y=FO['four'][s]; y2=y+FO['second'][s]; F=lambda w:(lambda Mc:(groups(P.reshape(-1,4,3,3),Mc[0],None,2)@Mc[1]).reshape(-1,2))(withw(w,D)); a=F(FOUR); k=FO['kind'][s]
    print('840 fours: mean field with second order over mean field %.3f (slopes %.3f); left of the sum after that factor %.4f'%((y*y2).sum()/(y*y).sum(),(es(y)[:,1]*es(y2)[:,1]).sum()/(es(y)[:,1]**2).sum(),np.sqrt(((y2-(y*y2).sum()/(y*y).sum()*y)**2).mean())))
    for nm,w in ws:
        b=F(w); print('  %-28s form over itself at the fours\' strength %.3f; with second order: left %.4f | %.3f of %.4f | %.3f, solved over form %.3f | %.3f'%(nm,(a*b).sum()/(a*a).sum(),*rm(es(y2)-es(b)),*rm(es(y2)),*((es(y2)*es(b)).sum(0)/(es(b)**2).sum(0))),' '.join('%s %.2f'%(q,(y2*b)[k==q].sum()/(b*b)[k==q].sum()) for q in ('star','path')))
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.141,tH=4.123,AO=2.228,AH=.409,rho=.775,fAHH=-1.746,A2=-.253)
    ratio(D,(('fours',FOUR),('law',LAW),('pack crowd',CROWD),('law bending, four dipole',dict(mu=FOUR['mu'],al=LAW['al'])),('law dipole, four bending',dict(mu=LAW['mu'],al=FOUR['al']))))
