import sys,time,numpy as np,fit as FT; from fit import *; from gen import gen
def go(tag,fixed,free,sub=4,nfev=25,parts=(4,5,9),full=False):
    names=list(free); f=lambda p:gen(WT,{**fixed,**dict(zip(names,p))}); t=time.time(); p,e,c=FT.fit(f,[free[k][0] for k in names],[free[k][1] for k in names],[free[k][2] for k in names],sub,nfev=nfev,parts=parts); print('%-46s %d numbers, cost %.0f:'%(tag,len(names),c),' '.join('%s %.3f+-%.3f'%(k,a,b) for k,a,b in zip(names,p,e)),'(%.0f s)'%(time.time()-t)); print('     ',FT.short(f,p),flush=True)
    if full: FT.report(f,p)
    return p,e,c
if __name__=='__main__':
    # where the lone water's own numbers alone put it, nothing formed: its charges with second moments, its own spread of the bending, its own cubic answer
    L=dict(chg='4',aL=0.224,aT=0.075,share=True)
    T2=dict(tO=(2.8,.3,7),tH=(3.0,.3,7)); W=dict(aL=(3.8,.1,5),aT=(1.8,.1,2.5))
    go('3 charges, spread free, T cube',dict(chg='3'),{**W,**T2,'ds':(-.1,-.4,.45)})
    go('  + lone cubic',dict(chg='3',b=1),{**W,**T2,'ds':(-.1,-.4,.45)})
    go('4 charges (moments), spread free',dict(chg='4'),{**W,**T2})
    go('  + lone cubic',dict(chg='4',b=1),{**W,**T2})
    go('4 charges, lone spread',L,T2)
    go('  + lone cubic',{**L,'b':1},T2)
