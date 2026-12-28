# the classical forms laid by field.c: a water as answering places + charges. forms are dictionaries made by the functions below
import sys,os,ctypes,numpy as np
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ.setdefault(k,'1')
HERE='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites/'; PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'; sys.path.insert(0,PACK); import forms
from forms import arm,s_,c_,seat0,LAW,FOUR,CROWD,KJ,es
L=ctypes.CDLL(HERE+'field.so'); D=ctypes.c_double; NO=13
dp=lambda a:a.ctypes.data_as(ctypes.POINTER(D)); ip=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_int))
SO,SH,SJ=np.array([0,0,0.]),np.array([arm*s_,0,arm*c_]),np.array([-arm*s_,0,arm*c_]); UH=np.array([s_,0,c_]); UJ=np.array([-s_,0,c_])
KIND=dict(bare=0,cube=1,exp=2,gauss=3,quart=4)
def groups(P,M,ty=None,more=0):          # P (n,m,3,3) -> (n,13) kJ/mol: the end; rounds 0,1,2; F^3 sums xxz yyz zzz; F^4 sums xxxx yyyy zzzz xxyy xxzz yyzz
    P=np.ascontiguousarray(P,float); n,m=P.shape[:2]; ty=np.zeros((n,m),np.int32) if ty is None else np.ascontiguousarray(ty,np.int32); out=np.zeros((n,NO)); a=lambda x:np.ascontiguousarray(x,float); i=lambda x:np.ascontiguousarray(x,np.int32)
    sp,qp,sr,C,DC,ali,W1,W2,Ax,rh=[a(M[k]) for k in ('sp','qp','sr','C','DC','ali','W1','W2','Ax','rh')]; cs,cl,ca,cb=[i(M[k]) for k in ('cs','cl','ca','cb')]
    A2=M.get('A2'); L.setpush2(sr.shape[0]**2,dp(a(np.zeros((sr.shape[0],)*2) if A2 is None else A2)),dp(a(np.ones((sr.shape[0],)*2) if A2 is None else M['R2'])))
    bad=L.groups(n,m,dp(P),ip(ty),sp.shape[0],dp(sp),dp(qp),sr.shape[0],dp(sr),len(cs),ip(cs),ip(cl),ip(ca),ip(cb),C.shape[-1],dp(C),dp(DC),dp(ali),KIND[M['k1']],KIND[M['k2']],dp(W1),dp(W2),dp(Ax),dp(rh),more,dp(out)); M['bad']=bad; return out*KJ
def root(A):         # C with C C^T = A for a stack of symmetric matrices; what is below nought is cut and told
    w,U=np.linalg.eigh(A); return U*np.sqrt(np.maximum(w,0))[...,None,:],w.min()
def dip(site): S=len(site); return dict(cs=np.repeat(site,3),cl=np.ones(3*S,int),ca=np.tile([0,1,2],S),cb=np.zeros(3*S,int))
def charges(mu,seat=seat0): q=np.asarray(mu,float)/(2*(arm*c_-seat)); return np.array([[0,0,seat],SH,SJ]),np.stack([-2*q,q,q],-1)
def finish(sp,qp,sr,co,alp,al,W1,W2,k1,k2,Ax=None,rh=None):          # alp (types,K,K) in the coordinates' own frame
    alp=np.asarray(alp); alp=alp[None] if alp.ndim==2 else alp; al=np.atleast_2d(al); qp=np.atleast_2d(qp); C,low=root(alp); sr=np.asarray(sr,float); K=len(co['cs']); Dm=np.zeros((3,K))
    for k in range(K):
        if co['cl'][k]==1: Dm[co['ca'][k],k]=1
        elif co['cl'][k]==0: Dm[:,k]=sr[co['cs'][k]]
    W1=np.broadcast_to(W1,(len(sr),len(sp))); W2=np.broadcast_to(W2,(len(sr),len(sr))); z=np.zeros((len(sr),len(sp))); return dict(sp=sp,qp=qp,sr=sr,C=C,DC=np.einsum('ak,tkr->tar',Dm,C),ali=1/al,W1=W1,W2=W2,Ax=z if Ax is None else Ax,rh=z+1 if rh is None else rh,k1=k1,k2=k2,low=low,**co)
def one(w,RS=3.8,RC=None,k='quart',seat=seat0,at=None):
    al=np.atleast_2d(w['al']); sp,qp=charges(np.atleast_1d(w['mu']),seat); A=np.zeros((len(al),3,3)); A[:,[0,1,2],[0,1,2]]=al; return finish(sp,qp,[[0,0,seat if at is None else at]],dip([0]),A,al,RC or RS,RS,k,k)
def three(w,p=forms.PAR,k1='cube',k2='cube',sp=None,qp=None):         # forms.atoms
    aL,aT,wo,wh,wf,ds=p; al=np.atleast_2d(w['al']); n=len(al); A=np.zeros((n,9,9)); a=lambda u:aT*np.eye(3)+(aL-aT)*np.outer(u,u); tot=np.zeros((n,3,3)); tot[:,[0,1,2],[0,1,2]]=al; A[:,:3,:3]=tot-a(UH)-a(UJ); A[:,3:6,3:6]=a(UH); A[:,6:,6:]=a(UJ)
    if sp is None: sp,qp=charges(np.atleast_1d(w['mu']),seat0+ds)
    W=np.array([wo,wh,wh]); return finish(sp,qp,[SO,SH,SJ],dip([0,1,2]),A,al,np.repeat(W[:,None],len(sp),1),wf*np.sqrt(np.outer(W,W)),k1,k2)
FO=forms.fours(); CR=forms.crowds()
def rm(x): return np.sqrt((x**2).mean(0))
if __name__=='__main__':
    import time
    P=FO['P'][:300,0]; t=time.time(); a=forms.fourth(P,lambda p:forms.atoms(p,FOUR)); t1=time.time(); b=groups(P,three(FOUR))[:,0]; print('fours, three atoms: greatest difference %.1e of %.3f; %.2f s against %.2f'%(abs(a-b).max(),abs(a).max(),time.time()-t1,t1-t))
    a=forms.fourth(P,lambda p:forms.rounds(p,FOUR)); b=groups(P,one(FOUR),more=1)[:,3]; print('two rounds: %.1e'%abs(a-b).max()); a=forms.fourth(P,lambda p:forms.rounds(p,FOUR,K=None)); b=groups(P,one(FOUR))[:,0]; print('the end: %.1e'%abs(a-b).max())
    P=CR['P17'][:4,0]; a=np.array([forms.past(p,lambda q:forms.atoms(q,CROWD)) for p in P]); t1=time.time(); b=groups(P,three(CROWD))[:,0]; print('17s: %.1e of %.3f, %.4f s a crowd'%(abs(a-b).max(),abs(a).max(),(time.time()-t1)/4))
    t1=time.time(); groups(FO['P'].reshape(-1,4,3,3),three(FOUR)); print('all fours %.2f s'%(time.time()-t1)); 
    t1=time.time(); groups(CR['P5'].reshape(-1,5,3,3),three(FOUR)); groups(CR['P9'].reshape(-1,9,3,3),three(FOUR)); print('5s and 9s %.2f s'%(time.time()-t1)); t1=time.time(); groups(CR['P17'].reshape(-1,17,3,3),three(FOUR)); print('17s %.2f s'%(time.time()-t1))
