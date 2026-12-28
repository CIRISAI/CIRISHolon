import cfit; from cfit import *
dr=FO['kind']=='drawn'; w=W4.copy(); w[~dr]=0; cfit.W4=w; keep4=T[4].copy(); fac=lambda y,x:'%.3f|%.3f'%tuple((y*x).sum(0)/(x*x).sum(0))
def tell(d,K=2,mode=9,cubic=(-12.7,-.04,-5.4)):
    c=tuple(d.get(k,v) for k,v in zip(('cx','cy','cz'),cubic)); f=es(value(D[4],F,d,mode,K,c)); o='solved over form: '+', '.join('%s %s'%(k,fac(keep4[FO['kind']==k],f[FO['kind']==k])) for k in ('drawn','star','path'))
    for n in (5,9,17): g=es(value(D[n],F,d,mode,K,c)); o+=', %d %s'%(n,fac(T[n],g))
    print('      '+o,flush=True)
