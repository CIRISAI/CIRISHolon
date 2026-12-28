# the small pressed bending (c) and pressed charge (b): slope of the forms at zero, fitted on the 840 fours, and what each would add to the whole crowds' sets past triples
import sys,time,itertools,json,glob,numpy as np
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/press_fours.py').read().split("\nif __name__=='__main__':")[0]; exec(src); W17=D+'whole17/'; t0=time.time(); ph=0.01
def dfour(a):
    o=[]
    for c,b in ((ph,0),(-ph,0),(0,ph),(0,-ph),(0,0)): o.append(np.stack([fourp(at(P0,v),w=LAW,c=c,a=a,b=b)[:,0] for v in (-0.03,0.03)],1))
    return o[4],(o[0]-o[1])/(2*ph),(o[2]-o[3])/(2*ph)
def past(P,f):
    n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); e2=f(P[pr]); m=np.zeros((n+1,n+1)); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum(0)-e3.sum(0)
L={r['i']:r for r in json.load(open(W17+'list17.json'))}; S_={}
for f in glob.glob(W17+'got/whole17_*.jsonl'):
    for l in open(f): r=json.loads(l); S_.setdefault(r['i'],{})[r['ln']]=r['past']
ok=sorted(i for i in S_ if len(S_[i])==2); nm=np.array([L[i]['name'] for i in ok]); y=1.06*np.array([[S_[i][-0.03],S_[i][0.03]] for i in ok]); en=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1)
for a in (1.0,2.0,3.0):
    F0,Fc,Fb=dfour(a); X=np.stack([Fc,Fb],2).reshape(-1,2); R=(Y-F0).reshape(-1)
    for tag,k in (('c',[0]),('b',[1]),('both',[0,1])):
        w,*_=np.linalg.lstsq(X[:,k],R,rcond=None); g=np.array([np.linalg.lstsq(np.delete(X[:,k].reshape(-1,2,len(k)),range(t,840,20),0).reshape(-1,len(k)),np.delete(R.reshape(-1,2),range(t,840,20),0).reshape(-1),rcond=None)[0] for t in range(20)]); er=(19/20*((g-g.mean(0))**2).sum(0))**.5; d=(R-X[:,k]@w).reshape(-1,2); print('a %.0f %-4s on the fours: '%(a,tag)+' '.join('%.4f +- %.4f'%q for q in zip(w,er))+'; left %.4f | %.3f (nothing: %.4f | %.3f)'%(rms(d)+rms(Y-F0)))
    A=[]; 
    for i in ok:
        Q0=np.array(L[i]['P']).reshape(1,-1,3,3); row=[]
        for v in (-0.03,0.03): P=at(Q0,v)[0]; q=[past(P,lambda x:answerp(x,LAW,c,a,b)[:,0]) for c,b in ((ph,0),(-ph,0),(0,ph),(0,-ph),(0,0))]; row.append([q[4],(q[0]-q[1])/(2*ph),(q[2]-q[3])/(2*ph)])
        A.append(row)
    A=np.array(A); z0,zc,zb=[en(A[:,:,j]) for j in range(3)]; d=en(y)-z0
    for n in ('ice240','liq300'):
        k=nm==n; f=lambda v:'%+.3f +- %.3f | %+.2f +- %.2f'%(v[:,0].mean(),v[:,0].std(ddof=1)/len(v)**.5,v[:,1].mean(),v[:,1].std(ddof=1)/len(v)**.5); print('   ',n,k.sum(),'crowds: solved (x1.06) less two rounds',f(d[k]),'; a hundredth of c adds',f(0.01*zc[k]),'; a hundredth of b',f(0.01*zb[k]))
print(round(time.time()-t0),'s')
