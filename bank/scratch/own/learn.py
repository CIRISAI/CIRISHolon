# the own pull formed on the 482 and the fresh triples together: what the folds leave on the fresh ones beside S4m's numbers, and through the level
import sys,json,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownread.py').read().split("\nif __name__")[0])
t0=time.time(); T0,X0,Y0,sh0,_=load('old'); T1,X1,Y1,sh1,_=load(sys.argv[1] if len(sys.argv)>1 else 'new'); DR=draws(); IX=json.load(open(D+'index.json'))
# a fresh draw's two sides are one group; the old ones keep theirs
g0=np.repeat([t['group'] for t in T0],3); g1=np.repeat([1000+IX[t['i']][0] for t in T1],3); X=np.concatenate([X0,X1]); Y=np.concatenate([Y0,Y1]); sh=np.concatenate([sh0,sh1]); g=np.concatenate([g0,g1]); _,g=np.unique(g,return_inverse=True)
rng=np.random.default_rng(5); perm=rng.permutation(g.max()+1); num,left,info=form(X,Y,sh,perm[g]); tellform(info); n0=len(X0)
P=pull(Y1); S4=P-pull(by(s4m(),X1)); L=pull(left)[n0:]
for nm,F in (('S4m',S4),('formed anew, left out',L)):
    print('%-22s arms %s | angle %s'%(nm,' '.join('%.3f'%(np.sqrt((F[sh1==k][:,:2]**2).mean())*KJ) if (sh1==k).any() else '-' for k in range(7)),' '.join('%.3f'%(np.sqrt((F[sh1==k][:,2]**2).mean())*KJ) if (sh1==k).any() else '-' for k in range(7)))); globals()['tell_']=1
    out=through(T1,F,DR,IX)
    for ph,ok in (('ice',lambda i:i<1000),('liquid',lambda i:i>=1000)):
        both=[i for i in DR if ok(i) and (i,0) in out and (i,1) in out]; a=np.array([out[(i,0)] for i in both]); b=np.array([out[(i,1)] for i in both]); m=(a+b)/2; s=(b-a)/0.09; n=len(both); print('   %-6s %3d draws: missed %.3f +- %.3f kJ/mol a molecule, slope %.2f +- %.2f'%(ph,n,m.mean(),m.std(ddof=1)/n**.5,s.mean(),s.std(ddof=1)/n**.5))
np.save(D+'numbers_new.npy',num); print('%.0f s, %d rows'%(time.time()-t0,len(X)))
