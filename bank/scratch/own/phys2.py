# forms of the own pull with the field's parts as light columns, by folds
import sys,json,time,numpy as np; ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'sumform.py').read().split("\nif __name__=='__main__':")[0])
P0,P1=np.load(D+'parts_old.npz'),np.load(D+'parts_new.npz'); F=np.concatenate([P0['F'],P1['F']]); C=np.concatenate([P0['C'],P1['C']]); R=np.concatenate([P0['R'],P1['R']])
tar=lambda q:np.stack([(q[:,0]+q[:,1])/2,q[:,2],(q[:,3]+q[:,4])/2,q[:,5],(q[:,0]-q[:,1])/2,(q[:,3]-q[:,4])/2],1)
s=lambda a:np.exp(-(R-5.3)/a)
def cols(name):
    T0,T12,H,A=[F[:,k] for k in range(4)]; near=lambda a:C[:,0]*s(a)[:,:1]+C[:,1]*s(a)[:,1:]; own=lambda a:T0*(s(a)[:,:1]+s(a)[:,1:])
    return dict(full=[A],parts=[T0,T12,H],near=[T0,T12,H,near(1.0)],near2=[T0,T12,H,near(1.0),near(0.5)],nearown=[T0,T12,H,near(1.0),own(1.0)],nearall=[T0,T12,H,near(1.0),near(0.5),own(1.0),own(0.5)],far=[T0,T12,H,near(2.0),near(0.7),own(2.0),own(0.7)])[name]
def run(name,big=1000.0,rid=None,S4=True,folds=10,tell=True):
    Q=[tar(q) for q in cols(name)]; left=np.zeros((n,6)); Kx=[]
    for p,ts in ((0,(0,1,2,3)),(1,(4,5))):
        A=np.concatenate([q[:,ts] for q in Q],1)*Ws[p][:,None]; A=A/np.sqrt((A**2).mean(0)); Kx.append((Ks[p] if S4 else 0)+big*(A@A.T))
    ff=perm[g]%folds
    for k in range(folds):
        tr,te=np.where(ff!=k)[0],np.where(ff==k)[0]
        for t in range(6):
            p=par(t); K=Kx[p][np.ix_(tr,tr)].copy(); K[np.diag_indices(len(tr))]+=(rid or RID)[t]*len(tr); c=cho_factor(K,lower=True,overwrite_a=True,check_finite=False); al=cho_solve(c,Y[tr,t]*Ws[p][tr],check_finite=False); left[te,t]=Y[te,t]-(Kx[p][np.ix_(te,tr)]@al)/Ws[p][te]
    if tell:
        P=pull(left)[n0:]; print('%-8s %s: left on the fresh: arms %s | angle %s   %.0f s'%(name,'with S4m columns' if S4 else 'alone',' '.join('%.3f'%(np.sqrt((P[sh1==k][:,:2]**2).mean())*KJ) for k in range(7)),' '.join('%.3f'%(np.sqrt((P[sh1==k][:,2]**2).mean())*KJ) for k in range(7)),time.time()-t0)); tellsum('   left out',left[n0:]); sys.stdout.flush()
    return left
if __name__=='__main__':
    for nm in ARG: a,_,b=nm.partition(':'); run(a,S4=b!='alone',folds=5)
