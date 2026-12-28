# the own pull formed with the field's answer (law 7's charges and bending) as columns of light penalty beside S4m's columns: what the folds leave, and the drawn sums
import sys,json,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'sumform.py').read().split("\nif __name__=='__main__':")[0])
g_={'__name__':'x'}; exec(open(D+'field.py').read().split("\nif __name__")[0],g_)
FP=g_['fieldpull'](['old','new']); FF=np.concatenate([FP['old'],FP['new']]); YF=np.stack([(FF[:,0]+FF[:,1])/2,FF[:,2],(FF[:,3]+FF[:,4])/2,FF[:,5],(FF[:,0]-FF[:,1])/2,(FF[:,3]-FF[:,4])/2],1)
chk=pull(YF); assert np.abs(chk-FF).max()<1e-12
def run(big,ridscale=1.0,tell=True):
    left=np.zeros((n,6))
    Kx=[]
    for p,ts in ((0,(0,1,2,3)),(1,(4,5))):
        C=YF[:,ts]*Ws[p][:,None]; C=C/np.sqrt((C**2).mean(0)); Kx.append(Ks[p]+big*(C@C.T))
    for k in range(10):
        tr,te=np.where(f!=k)[0],np.where(f==k)[0]
        for t in range(6):
            p=par(t); K=Kx[p][np.ix_(tr,tr)].copy(); K[np.diag_indices(len(tr))]+=RID[t]*ridscale*len(tr); c=cho_factor(K,lower=True,overwrite_a=True,check_finite=False); al=cho_solve(c,Y[tr,t]*Ws[p][tr],check_finite=False); left[te,t]=Y[te,t]-(Kx[p][np.ix_(te,tr)]@al)/Ws[p][te]
    P=pull(left)[n0:]; print('with the field, weight %g, ridge x%g: left on the fresh: arms %s | angle %s'%(big,ridscale,' '.join('%.3f'%(np.sqrt((P[sh1==k][:,:2]**2).mean())*KJ) for k in range(7)),' '.join('%.3f'%(np.sqrt((P[sh1==k][:,2]**2).mean())*KJ) for k in range(7))))
    tellsum('   left out',left[n0:]); return left
if __name__=='__main__':
    for big in (0,100,3000,1e5): run(big)
    print('%.0f s'%(time.time()-t0))
