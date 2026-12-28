# crowds that came after the forming's copy was taken: unseen by the form in every way
import json; import knobs as KN; from knobs import *
z=np.load(fld.PACK+'/crowds.npz'); d=json.load(open(HERE+'final.json'))
for n in (5,9,17):
    old=set(CR['i%d'%n].tolist()); k=np.array([i not in old for i in z['i%d'%n]]); print(n,'now',len(k),'new',k.sum())
    if k.sum()<4: continue
    P=z['P%d'%n][k]; y=es(z['past%d'%n][k]); nm=z['name%d'%n][k]
    for tag,(M,c),m in (('two rounds of the form',KN.full(d['seven2']),6),('to the end',KN.full(d['seven']),2)):
        x=es((groups(P.reshape(-1,n,3,3),M,None,m)@c).reshape(-1,2)); e=y-x
        for ph in PH:
            s=nm==ph
            if s.sum()>2: print('  ',tag,n,ph,s.sum(),'solved %+.3f | %+.2f, less form %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f'%(*y[s].mean(0),e[s][:,0].mean(),e[s][:,0].std(ddof=1)/s.sum()**.5,e[s][:,1].mean(),e[s][:,1].std(ddof=1)/s.sum()**.5,*rm(e[s])))
