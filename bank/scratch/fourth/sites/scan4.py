import knobs as KN; import fit as FT; from fit import *; import sys,time
def go(tag,fixed,free,sub=8,nfev=25,parts=(4,5,9),show=True):
    names=list(free); f=lambda p:KN.full({**fixed,**dict(zip(names,p))}); t=time.time(); p,e,c=FT.fit(f,[free[k][0] for k in names],[free[k][1] for k in names],[free[k][2] for k in names],sub,nfev=nfev,parts=parts); print('%-46s %d numbers, cost %.0f:'%(tag,len(names),c),' '.join('%s %.3f+-%.3f'%(k,a,b) for k,a,b in zip(names,p,e)),'(%.0f s)'%(time.time()-t))
    if show: print('     ',FT.short(f,p),flush=True)
    return {**fixed,**dict(zip(names,p.tolist()))},c
L=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1); T=dict(tO=(2.96,.3,7),tH=(3.99,.3,7)); W=dict(aL=(.24,.02,.6),aT=(.12,.0,.31)); X=dict(tOH=(3.,.3,7)); R=dict(rho=(.73,.3,1.6)); PU=dict(AO=(1.87,-30,60),AH=(.46,-20,30))
if __name__=='__main__':
    go('lone + push, fours alone',L,{**T,**PU,**R},parts=(4,))
    go('spread free + push, fours alone',L,{**W,**T,**PU,**R},parts=(4,))
    go('lone + push, fives and nines alone',L,{**T,**PU,**R},parts=(5,9))
    go('lone + push + clouds push each other',L,{**T,**PU,**R,'A2':(0.,-5,5)})
    go('lone + push, push on H clouds apart',L,{**T,**PU,**R,'fAH':(.8,-5,5)})
    go('lone + push, own reach for H',L,{**T,**PU,**R,'rhoH':(.6,.2,1.6)})
