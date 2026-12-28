# the numbers of the own pull for the trial's next law: S4m's columns, the field's parts as the columns say them with free coefficients, the rest by the ridge; on every whole solved triple
# usage: finalown.py OUT FEATURES,..
import sys,json,time,numpy as np; ARG_=sys.argv[1:]; sys.argv=sys.argv[:1]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'taught.py').read().split("\nif __name__=='__main__':")[0]); ARG=ARG_
sel=ARG[1].split(','); BIG=1000.0; numbers=np.zeros((6,E+O))
for p,ts in ((0,(0,1,2,3)),(1,(4,5))):
    B=(Be if p==0 else Bo); nt=4 if p==0 else 2; idx=[4*NM.index(s)+c if p==0 else 2*NM.index(s)+c for s in sel for c in range(nt)]; Bsel=B[:,idx]; Z=X[:,side(ts[0])]; w=Ws[p]; A=(Z@Bsel)*w[:,None]; sa=np.sqrt((A**2).mean(0)); A=A/sa
    Zw=Z*w[:,None]; sc=np.sqrt((Zw**2).mean(0)); sc[sc==0]=1; Zs=Zw/sc
    K0=Zs@Zs.T+BIG*(A@A.T)
    for t in ts:
        K=K0.copy(); K[np.diag_indices(n)]+=RID[t]*n; al=cho_solve(cho_factor(K,lower=True,overwrite_a=True,check_finite=False),Y[:,t]*w,check_finite=False)
        coef=BIG*(A.T@al)/sa; numbers[t,side(t)]=(Zs.T@al)/sc+Bsel@coef; print(NAMES[t],'the parts of its own target, coefficients',[round(float(coef[k*nt+(t if p==0 else t-4)]),3) for k in range(len(sel))],'%.0f s'%(time.time()-T00),flush=True)
np.save(D+ARG[0]+'.npy',numbers); np.concatenate([numbers[t,side(t)] for t in range(6)]).tofile(D+ARG[0]+'.f64')
F=by(numbers,X); d=pull(Y)-pull(F); print('on the rows themselves: arms',' '.join('%.3f'%(np.sqrt((d[sh==k][:,:2]**2).mean())*KJ) for k in range(7)),'| angle',' '.join('%.3f'%(np.sqrt((d[sh==k][:,2]**2).mean())*KJ) for k in range(7))); tellsum('on the rows themselves',(Y-F)[n0:])
