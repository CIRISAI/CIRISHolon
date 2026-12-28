# the own pull = the field's parts as S4m's columns say them (taught on the map's triples) times free coefficients + the ridge's rest; by folds on the solved triples
# usage: taught.py FEATURES,.. [save]    features of own first rest near full
import sys,json,time,numpy as np; ARG=sys.argv[1:]; sys.argv=sys.argv[:1]; T00=time.time()
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'sumform.py').read().split("\nif __name__=='__main__':")[0]); 
src=open(D+'teach.py').read().split("if __name__=='__main__':")[0]; exec(src[src.index('g_='):])
def taughtB(ridge=1e-7):
    import os
    if os.path.exists(D+'taughtB.npz') and '--again' not in ARG: z=np.load(D+'taughtB.npz'); return z['Be'],z['Bo']
    P=json.load(open(D+'mc_a.json')); Z=np.fromfile(D+'mc_a.f32',np.float32).reshape(-1,E+O); x=np.array([p['x'] for p in P]).reshape(-1,3,3,3); s_=shells(x); Y4=np.load(D+'mc_a_feat.npy'); Be=teach(Z[:,:E],Y4[:,:,:4].reshape(len(Y4),-1),s_,ridge); Bo=teach(Z[:,E:],Y4[:,:,4:].reshape(len(Y4),-1),s_,ridge); np.savez(D+'taughtB.npz',Be=Be,Bo=Bo); return Be,Bo
Be,Bo=taughtB(); Fe=(X[:,:E]@Be).reshape(-1,4,4); Fo=(X[:,E:]@Bo).reshape(-1,4,2); FT=np.concatenate([Fe,Fo],2)     # n,4 features (own first rest near), 6 targets
def exact():
    o=features(['old','new']); return np.concatenate([o['old'],o['new']])
NM=('own','first','rest','near')
def run(sel,FX,label,big=1000.0,folds=10,final=False,rid=None):
    Q=[FX[:,NM.index(s)] if s!='full' else FX[:,:3].sum(1) for s in sel]; left=np.zeros((n,6)); Kx=[]; rid=rid or RID
    for p,ts in ((0,(0,1,2,3)),(1,(4,5))):
        A=np.concatenate([q[:,ts] for q in Q],1)*Ws[p][:,None]; A=A/np.sqrt((A**2).mean(0)); Kx.append(Ks[p]+big*(A@A.T))
    ff=perm[g]%folds
    for k in range(folds):
        tr,te=np.where(ff!=k)[0],np.where(ff==k)[0]
        for t in range(6):
            p=par(t); K=Kx[p][np.ix_(tr,tr)].copy(); K[np.diag_indices(len(tr))]+=rid[t]*len(tr); c=cho_factor(K,lower=True,overwrite_a=True,check_finite=False); al=cho_solve(c,Y[tr,t]*Ws[p][tr],check_finite=False); left[te,t]=Y[te,t]-(Kx[p][np.ix_(te,tr)]@al)/Ws[p][te]
    P=pull(left)[n0:]; print('%-28s left on the fresh: arms %s | angle %s   %.0f s'%(label+' '+'+'.join(sel),' '.join('%.3f'%(np.sqrt((P[sh1==k][:,:2]**2).mean())*KJ) for k in range(7)),' '.join('%.3f'%(np.sqrt((P[sh1==k][:,2]**2).mean())*KJ) for k in range(7)),time.time()-T00)); tellsum('   left out',left[n0:]); sys.stdout.flush(); return left
if __name__=='__main__':
    print(len(T1),'fresh triples whole'); FE=exact(); d=FT-FE
    for q in range(4): print('taught less exact on the solved places, %-6s arms sum %s | angle %s'%(NM[q],*(' '.join('%.3f'%(np.sqrt((d[sh==k][:,q,c]**2).mean())*KJ) for k in range(7)) for c in (0,1))))
    for a in ARG:
        if a.startswith('--'): continue
        sel=a.split(','); run(sel,FE,'exact',folds=5); run(sel,FT,'taught',folds=5)
