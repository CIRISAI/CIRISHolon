# where a form misses the drawn fours: summed over the slab (each four weighed by one over its chance), by the span of the four
from fit import *; from push1 import *
q=forms.fours(); p=np.load('fr2.npy'); s=q['kind']=='drawn'; P=q['P'][s]; Y=es(q['four'][s]); ch=q['chance'][s]; nm=q['name'][s]; G=Groups(P,'four'); X={k:es(G(lambda A,f=f:f(A,forms.FOUR))) for k,f in (('two rounds',forms.rounds),('three atoms',forms.atoms),('one, push',lambda A,w:one_pushed(A,w,p[1])))}
O=P.mean(1)[:,:,0]; d=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1)
# the longest link of the shortest tree that joins the four
def tree(D):
    inn=[0]; L=[]
    while len(inn)<4: o=[j for j in range(4) if j not in inn]; b=min((D[i,j],j) for i in inn for j in o); L.append(b[0]); inn.append(b[1])
    return max(L),sum(L)
t=np.array([tree(x) for x in d]); np.save('tree.npy',t)
for n in ('liq300','ice240'):
    k=nm==n; W=1/ch[k]; W=W/len(W); tot=(W[:,None]*Y[k]).sum(0); print(n,'sum over the slab of the solved fours',tot.round(1),'+-',(np.std(W[:,None]*Y[k]*len(W),axis=0)/len(W)**.5).round(1))
    for lo,hi in ((0,5.8),(5.8,7),(7,8.5),(8.5,99),(0,99)):
        c=(t[k][:,0]>=lo)&(t[k][:,0]<hi)
        if c.sum()<5: continue
        v=lambda A:(W[c][:,None]*A[c]).sum(0)/abs(tot[0]); e=lambda A:np.sqrt(((W[c][:,None]*A[c])**2).sum(0))/abs(tot[0]); print('   longest link %4.1f to %4.1f: %4d fours, solved %+.3f | %+.2f of the whole;'%(lo,hi,c.sum(),*v(Y[k])),'; '.join('%s misses %+.3f+-%.3f | %+.2f+-%.2f'%(m,*[x for z in zip(v(Y[k]-X[m][k]),e(Y[k]-X[m][k])) for x in z]) for m in X))
