# what the fresh triples say of the two forms of the own pull: the miss in the arms' slopes and the angle's by shells, and through the level (chance-weighed), its mean and its slope in ln V
# usage: ownread.py [NEW]
import sys,json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownform.py').read().split("\nif __name__")[0])
def draws():
    d={}; 
    for n in ('draw_ice.json','draw_liq.json'):
        for r in json.load(open(D+n)): d[r['i']]=r
    return d
def through(T,delta,DR,IX):      # delta (3 per triple, 6): solved less form, hartree a bohr; -> per draw, side: sum over waters of D . delta over the chance
    out={}
    for k,t in enumerate(T):
        i,side=IX[t['i']]; r=DR[i]; s=0.0
        for w in range(3):
            g=r['D'][side][w]
            if g is None: continue
            s+=KJ*float(np.dot(np.array(g,float),delta[3*k+w]))
        out[(i,side)]=s/r['chance']
    return out
def tell(out,DR,name):
    for ph,ok in (('ice',lambda i:i<1000),('liquid',lambda i:i>=1000)):
        both=[i for i in DR if ok(i) and (i,0) in out and (i,1) in out]
        if len(both)<4: print(name,ph,len(both),'draws whole'); continue
        a=np.array([out[(i,0)] for i in both]); b=np.array([out[(i,1)] for i in both]); m=(a+b)/2; s=(b-a)/0.09; n=len(both); print('%-10s %-6s %3d draws: the level %.3f +- %.3f kJ/mol a molecule, its slope %.2f +- %.2f a unit of ln V'%(name,ph,n,m.mean(),m.std(ddof=1)/n**.5,s.mean(),s.std(ddof=1)/n**.5))
if __name__=='__main__':
    T,X,Y,sh,d=load(sys.argv[1] if len(sys.argv)>1 else 'new'); DR=draws(); IX=json.load(open(D+'index.json')); print(len(T),'triples'); one=DR[IX[T[0]['i']][0]]; print({k:(v if not isinstance(v,(list,dict)) else (len(v))) for k,v in one.items()}); print('D of one:',one['D'][0][0]); print('own6 of one',one['own6'][0][0])
    P=pull(Y); S4=pull(by(s4m(),X)); O6=np.array([[one6 if one6 is not None else [np.nan]*6 for one6 in DR[IX[t['i']][0]]['own6'][IX[t['i']][1]]] for t in T],float).reshape(-1,6)
    for nm,F in (('S4m',S4),('own6',O6)):
        ok=~np.isnan(F).any(1); L=P-F; print(nm,'rows',ok.sum(),'miss by shells: arms',' '.join('%.3f'%(np.sqrt((L[ok&(sh==k)][:,:2]**2).mean())*KJ) if (ok&(sh==k)).any() else '-' for k in range(7)),'| angle',' '.join('%.3f'%(np.sqrt((L[ok&(sh==k)][:,2]**2).mean())*KJ) if (ok&(sh==k)).any() else '-' for k in range(7)),'| arms\' size',' '.join('%.2f'%(np.sqrt((P[ok&(sh==k)][:,:2]**2).mean())*KJ) if (ok&(sh==k)).any() else '-' for k in range(7)),'| rows',[int((ok&(sh==k)).sum()) for k in range(7)])
        L=np.where(np.isnan(L),0,L); tell(through(T,L,DR,IX),DR,nm+' missed')
    tell(through(T,P,DR,IX),DR,'solved'); tell(through(T,S4,DR,IX),DR,'S4m'); tell(through(T,np.nan_to_num(O6),DR,IX),DR,'own6')
