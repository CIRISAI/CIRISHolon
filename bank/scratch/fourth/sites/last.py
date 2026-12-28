# the two-round form with its cubic answer on the dipoles after two rounds; and the scorer's lines for all, through field.c, every group at one strength
import json; from scan5 import *; from final import T2 as TT,PU as PP_,HH,A
def lines(f,n=(5,9,17)):
    x=value(f,[],4); d=Y[4]-x
    for k in ('drawn','star','path'):
        for ph in ('ice240','liq300'): s=(FO['kind']==k)&(FO['name']==ph); print('fours %-5s %-6s %4d: size %.4f | %.3f, left %.4f | %.3f, solved over it %.2f | %.2f'%(k,ph,s.sum(),*rm(Y[4][s]),*rm(d[s]),*((x*Y[4])[s].sum(0)/(x*x)[s].sum(0))))
    for m in n:
        X=value(f,[],m)
        for ph in PH: s=CR['name%d'%m]==ph; e=Y[m][s]-X[s]; r=s.sum()**.5; print('crowds of %2d %-6s %3d: solved %+.3f | %+.2f, solved less form %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f, corr %.2f %.2f'%(m,ph,s.sum(),*Y[m][s].mean(0),e[:,0].mean(),e[:,0].std(ddof=1)/r,e[:,1].mean(),e[:,1].std(ddof=1)/r,*rm(e),*(np.corrcoef(X[s][:,a],Y[m][s][:,a])[0,1] for a in (0,1))))
if __name__=='__main__':
    out=json.load(open(HERE+'final.json')); out['seven2']=joint('seven numbers, two rounds, cubic on the dipoles after them',{**L,'K':2},{**TT,**PP_,**HH,**A},sub=4); json.dump(out,open(HERE+'final.json','w'))
    print('\nTHE FORM, two rounds'); lines(lambda p:KN.full(out['seven2'])); print('\nTHE FORM, to the end'); lines(lambda p:KN.full(out['seven']))
    r2=np.zeros(NO); r2[3]=1; e=np.zeros(NO); e[0]=1; print('\nthe law\'s two rounds, at one strength'); lines(lambda p:(one(WT),r2)); print('\nthree atoms, at one strength'); lines(lambda p:(three(WT),e))
