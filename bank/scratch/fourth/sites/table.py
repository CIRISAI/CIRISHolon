# what each number buys, one at a time. Formed on 480 of the 3,840 fours (every eighth) with all crowds of 5 and 9; cost told on all fours; the 17s and the dipoles of pairs and threes never seen here
import sys; from scan5 import *
import warnings; warnings.filterwarnings('ignore')
def line(tag,fixed,free,parts=(4,5,9),sub=8):
    t=time.time(); D,c=go(tag,fixed,free,sub=sub,show=False,parts=parts) if free else (dict(fixed),0); f=lambda p:KN.full(D); r4,r5,r9=[(lambda r:r@r)(FT.rest(f,[],1,(k,))) for k in (4,5,9)]; q=DF.rd(D); print('  cost: fours %.0f fives %.0f nines %.0f = %.0f ; dipoles (unseen) %.0f\n     '%(r4,r5,r9,r4+r5+r9,q@q),FT.short(f,[]),flush=True); return D
N=dict(chg='4',aL=0.224,aT=0.075,share=True,b=0); T2=dict(tO=(3.1,.3,7),tH=(3.6,.3,7)); T1=dict(tO=(3.1,.3,7)); W=dict(aL=(.24,.02,.6),aT=(.1,.0,.31)); PU=dict(AO=(1.6,-30,60),AH=(.33,-20,30),rho=(.78,.3,1.6)); C=dict(L); HH={'fAHH':(-1.,-9,9)}; A={'A2':(-.3,-9,9)}; CO={'cO':(.8,.05,1.5)}
if __name__=='__main__':
    print('1 the lone water\'s charges, spread; pulls softened by two lengths'); line('two lengths',N,T2)
    print('2 1 + the spread of the bending free'); line('',N,{**T2,**W})
    print('3 1 + the lone water\'s cubic answer (nothing formed)'); line('',C,T2)
    print('4 3 + the spread free'); line('',C,{**T2,**W})
    print('5 3 + the charges softened by two clouds'); line('',C,{**T2,'cO':(.4,.05,1.5),'cH':(.4,.05,1.5)})
    print('6 3 + the push of the neighbour\'s cloud: O, H, reach'); line('',C,{**T2,**PU})
    print('7 6 without the cubic answer'); line('',N,{**T2,**PU})
    print('8 6 + the lone quartic answer (nothing formed)'); line('',{**C,'g':1},{**T2,**PU})
    print('9 6 + the clouds\' own contact'); line('',C,{**T2,**PU,**A})
    print('10 6 + hydrogen on hydrogen apart'); line('',C,{**T2,**PU,**HH})
    print('11 6 + both'); line('',C,{**T2,**PU,**HH,**A})
    print('12 11 + the oxygen charge\'s cloud'); line('',C,{**T2,**PU,**HH,**A,**CO})
    print('13 12 + the spread free'); line('',C,{**T2,**PU,**HH,**A,**CO,**W})
