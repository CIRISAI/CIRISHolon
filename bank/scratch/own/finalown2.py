# the numbers of the own pull for the trial's next law: S4m's columns by the ridge and the field's four parts with free coefficients; on every whole solved triple; writes OUT.json { numbers: 6 lists, parts: 6 lists of [part, target, coefficient] } and what the folds leave
# usage: finalown2.py OUT [folds]
import sys,json,time,os,numpy as np; ARG_=sys.argv[1:]; sys.argv=sys.argv[:1]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'taught.py').read().split("\nif __name__=='__main__':")[0]); ARG=ARG_
f_=D+'exact_%d.npy'%n; FE=np.load(f_) if os.path.exists(f_) else exact(); np.save(f_,FE); SEL=('own','first','rest','near'); BIG=1000.0; out=dict(numbers=[],parts=[],rows=n)
if len(ARG)>1: run(list(SEL),FE,'exact',folds=int(ARG[1]))
for p,ts in ((0,(0,1,2,3)),(1,(4,5))):
    Z=X[:,side(ts[0])]; w=Ws[p]; C=np.concatenate([FE[:,NM.index(s)][:,ts] for s in SEL],1); names=[(s,t) for s in SEL for t in ts]; A=C*w[:,None]; sa=np.sqrt((A**2).mean(0)); A=A/sa; Zw=Z*w[:,None]; sc=np.sqrt((Zw**2).mean(0)); sc[sc==0]=1; Zs=Zw/sc; K0=Zs@Zs.T+BIG*(A@A.T)
    for t in ts:
        K=K0.copy(); K[np.diag_indices(n)]+=RID[t]*n; al=cho_solve(cho_factor(K,lower=True,overwrite_a=True,check_finite=False),Y[:,t]*w,check_finite=False); b=(Zs.T@al)/sc; c=BIG*(A.T@al)/sa; out['numbers'].append(b.tolist()); out['parts'].append([[s,int(u),float(v)] for (s,u),v in zip(names,c)]); print(NAMES[t],' '.join('%s%d %.2f'%(s,u,v) for (s,u),v in zip(names,c)),'%.0f s'%(time.time()-T00),flush=True)
json.dump(out,open(D+ARG[0]+'.json','w')); num=np.zeros((6,E+O)); 
for t in range(6): num[t,side(t)]=out['numbers'][t]
F=by(num,X); 
for t in range(6): F[:,t]+=sum(v*FE[:,NM.index(s),u] for s,u,v in out['parts'][t])
d=pull(Y-F); print('on the rows themselves: arms',' '.join('%.3f'%(np.sqrt((d[sh==k][:,:2]**2).mean())*KJ) for k in range(7)),'| angle',' '.join('%.3f'%(np.sqrt((d[sh==k][:,2]**2).mean())*KJ) for k in range(7))); tellsum('on the rows themselves',(Y-F)[n0:])
