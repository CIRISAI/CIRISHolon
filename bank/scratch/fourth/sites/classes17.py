# which sets of the crowds of 17 (and 9) carry what the form leaves: every set of four that holds the middle water, summed by its kind of bonds, then the crowds' misses laid on the kinds' sums
import itertools,sys; import knobs as KN; from knobs import *; from parts import shape
def label(P):
    s=shape(P); b,dm=s['bonds'],s['dmax']; return np.where((b==4)&(dm==2),6,np.where((b==3)&(dm==2),0,np.where((b==3)&(dm==3),1,np.where((b==2)&(dm==2),2,np.where(b==2,3,np.where(b==1,4,np.where(b==0,5,6)))))))
NM=['chain of four','star','three and one apart','two pairs','one bond','no bond','rings and closer']
def sums(D,n):
    P=PP[n]; k=len(P); M,c=KN.full(D); more=2 if np.any(c[4:]) else 0; out=np.zeros((k,2,7)); mid=P.mean(1); cnt=np.zeros((k,7))
    T=np.array([(0,)+t for t in itertools.combinations(range(1,n),3)])
    for a in range(0,k,20):
        Q=P[a:a+20][:,:,T]; q=Q.shape[0]; ty=np.repeat(TY[n][a:a+20][:,T][:,None],2,1); v=(groups(Q.reshape(-1,4,3,3),M,ty.reshape(-1,4),more)@c).reshape(q,2,len(T)); l=label(mid[a:a+20][:,T].reshape(-1,4,3,3)).reshape(q,len(T))
        for j in range(7): out[a:a+20,:,j]=(v*(l==j)[:,None]).sum(2); cnt[a:a+20,j]=(l==j).sum(1)
    return out,cnt,(groups(P.reshape(-1,n,3,3),M,np.repeat(TY[n],2,0),more)@c).reshape(k,2)
def tell(D,sizes=(17,9)):
    for n in sizes:
        S,cnt,tot=sums(D,n); E=np.stack([S.mean(1),(S[:,1]-S[:,0])/0.06],1); d=Y[n]-es(tot); five=es(tot)-E.sum(2)
        for ph in PH:
            k=CR['name%d'%n]==ph; print('  %d %s: '%(n,ph)+'; '.join('%s (%.0f) %+.2f|%+.1f'%(NM[j],cnt[k][:,j].mean(),*E[k][:,:,j].mean(0)) for j in range(7))+'; five and more %+.3f|%+.2f; miss %+.3f|%+.2f'%(*five[k].mean(0),*d[k].mean(0)))
        if n==17:
            X=np.concatenate([E,five[:,:,None]],2); w=np.array([1,.25]); A=(X*w[None,:,None]).reshape(-1,8); b=(d*w).ravel(); 
            for tag,cols in (('all kinds',[0,1,2,3,4,5,6,7]),('chains, stars, rest of the bonded',[0,1,2,3])):
                c,*_=np.linalg.lstsq(A[:,cols],b,rcond=None); r=b-A[:,cols]@c; H=np.linalg.inv(A[:,cols].T@A[:,cols]); g=(A[:,cols]*r[:,None]).reshape(-1,2,len(cols)).sum(1); e=np.sqrt(np.diag(H@(g.T@g)@H)); print('  the misses of the 17s on the kinds\' sums (%s), cost %.2f to %.2f:'%(tag,b@b,r@r),'; '.join('%s x (1 %+.3f +- %.3f)'%((NM+['five and more'])[j],a,s) for j,a,s in zip(cols,c,e))); left=(b-A[:,cols]@c).reshape(-1,2)/w
                for ph in PH: k=CR['name17']==ph; print('      then left',ph,'%+.3f | %+.2f'%tuple(left[k].mean(0)),end='')
                print()
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.194,tH=3.569,AO=2.391,AH=.404,rho=.805,cO=.863,A2=-.591); tell(D)
