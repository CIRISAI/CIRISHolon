# what the neighbours' longer arms add to the pull on a water's arms, by the law's own answer of the whole crowd (its charges and bending taken at the longer arms); beside the solved place
# usage: longer.py seventeen | longer.py rest|ice240|liq300 RC count DELTA
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; keep_=sys.argv; sys.argv=['x']; src_=open(D+'crowd.py').read().split("if __name__=='__main__':")[0]; exec(src_)
base=dict(q0=q0,d=d,AL=AL.copy())
def neighbour(da):      # a neighbour's charge, its places and its bending with both its arms da longer: linear in the kernel's own seven places
    m1=(mu[2]-mu[1]+mu[4]-mu[3])/(2*h); a1=(al[2]-al[1]+al[4]-al[3])/(2*h); m=mu[0]+da*m1; q=m[2]/(2*((arm+da)*c-d)); return q,al[0]+da*a1
def one2(X,W,da):       # the whole crowd's answer alone, the neighbours' arms da longer: pulls on X
    n=len(W); q,ALn=neighbour(da); W2=W.copy(); u=(W[:,1:]-W[:,:1])/arm; W2[:,1:]=W[:,:1]+u*(arm+da); RX=axes(X); RW=axes(W); O=X[0]; sx=O+RX[:,2]*d; sites=O+np.einsum('ij,nkj->nki',RX,PL); aX=np.einsum('ij,njk,lk->nil',RX,BE,RX); aXi=np.linalg.inv(aX)
    seat=W[:,0]+RW[:,:,2]*d; src=np.stack([seat,W2[:,1],W2[:,2]],1); qs=np.array([-2*q,q,q]); aB=np.einsum('nij,j,nkj->nik',RW,ALn,RW); aBi=np.linalg.inv(aB); Fxb=field(sx,src,qs).sum(1); Fbx=field(seat[None,:,None,:],sites[:,None,:,:],CH[:,None,:]).sum(2); Txb=tens(sx,seat)
    Fbb=field(seat[:,None,None,:],src[None],qs).sum(2); i=np.arange(n); Fbb[i,i]=0; v=seat[:,None]-seat[None]; r2=(v**2).sum(-1); r2[i,i]=1; b1,b2=bs(r2); Tbb=b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3); Tbb[i,i]=0
    # the direct pull of the neighbours' charges on X's moved charges stands in it too
    N=3*(n+1); M=np.zeros((7,N,N)); F=np.zeros((7,N)); big=-np.swapaxes(Tbb,1,2).reshape(3*n,3*n)
    for j in range(n): big[3*j:3*j+3,3*j:3*j+3]=aBi[j]
    M[:,3:,3:]=big; M[:,:3,:3]=aXi; tx=np.swapaxes(Txb,0,1).reshape(3,3*n); M[:,:3,3:]=-tx; M[:,3:,:3]=-tx.T; F[:,:3]=Fxb.sum(0); F[:,3:]=(Fbx+Fbb.sum(1)[None]).reshape(7,3*n)
    e=-0.5*(F*np.linalg.solve(M,F[...,None])[...,0]).sum(-1); r=np.sqrt(((sites[:,:,None,None]-src[None,None])**2).sum(-1)); el=np.einsum('nk,nkjl,l->n',CH,1/r,qs); return pulls(e),pulls(el)
f_=lambda v:' '.join('%7.2f'%x for x in v)
def main_():
    if keep_[1]=='seventeen':
        PL_=json.load(open(D+'../gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places']
        for w_ in (0,1):
            for s_ in (0,-0.03,0.03):
                P=np.array([p['x'] for p in PL_ if p['water']==w_ and p['strain']==s_ and p['move']=='rest'][0]).reshape(17,3,3); a0,b0=one2(P[0],P[1:],0.0); a1,b1_=one2(P[0],P[1:],0.05); print(w_,s_,'0.05 longer adds: answer',f_(a1-a0),'| charges alone',f_(b1_-b0),'| together',f_(a1-a0+b1_-b0),flush=True)
        return
    nm,RC,cnt,da=keep_[1],float(keep_[2]),int(keep_[3]),float(keep_[4]); src=open(D+'past7.py').read(); a=src.index('def get(name,vol):'); b=src.index("\nif __name__=='__main__':"); g_=dict(globals()); exec(src[a:b],g_); F=g_['get'](nm,1.0)
    mid=[(j,w) for j,(r,s_) in enumerate(F) for w in np.argsort(np.abs(r[:,0,2]-np.median(r[:,0,2])))[:max(20,240//len(F))]]; rng=np.random.default_rng(5); rng.shuffle(mid); A_=[]
    for j,w in mid[:cnt]:
        X,W=crowd(*F[j],w,RC); a0,b0=one2(X,W,0.0); a1,b1_=one2(X,W,da); A_.append(np.r_[a1-a0,b1_-b0])
    A_=np.array(A_); t=A_[:,:6]+A_[:,6:]; m=lambda v:'%.2f ± %.2f'%(v.mean(),v.std(ddof=1)/len(v)**.5); print(nm,len(A_),'waters,',len(W),'neighbours, arms',da,'longer: slope',m(t[:,:2].mean(1)),'(charges alone',m(A_[:,6:8].mean(1)),') angle',m(t[:,2]),'curve',m(t[:,3:5].mean(1)))
main_()
