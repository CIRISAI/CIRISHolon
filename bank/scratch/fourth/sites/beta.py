import numpy as np,fld; from fld import *
CR=np.load(HERE+'data/crowds.npz')
W5=dict(mu=np.array([0.7992,0.8069,0.8078,0.7952]),al=np.array([[8.95,7.535,8.166],[8.662,7.178,7.77],[8.585,7.125,7.695],[9.167,7.673,8.32]]))
def lay(mk,more=2):
    M=mk(W5); out={}
    for n in (5,9,17):
        P=CR['P%d'%n]; k=len(P); ty=np.ones((2*k,n),np.int32); ty[:,0]=0
        if n==9: ty[:]=1; ty[:,0]=3
        if n==17: ty[:]=1; ty[:,:5]=3
        out[n]=groups(P.reshape(-1,n,3,3),M,ty,more).reshape(k,2,NO)
    P=FO['P']; out[4]=groups(P.reshape(-1,4,3,3),M,np.full((2*len(P),4),2,np.int32),more).reshape(len(P),2,NO); return out
esx=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1)
Y={n:es(CR['past%d'%n]) for n in (5,9,17)}; Y[4]=es(FO['four'])
def fit(sets,cols,o):
    A=[];b=[]
    for n,s in sets:
        x=esx(o[n][s])[...,cols]; y=Y[n][s]-esx(o[n][s])[...,0]; w=np.array([1,0.25])*{4:1,5:1,9:.6,17:.3}[n]; A.append((x*w[None,:,None]).reshape(-1,len(cols))); b.append((y*w).ravel())
    A=np.concatenate(A); b=np.concatenate(b); c,*_=np.linalg.lstsq(A,b,rcond=None); r=b-A@c; cov=np.linalg.inv(A.T@A)*(r@r)/(len(b)-len(c)); return c,np.sqrt(np.diag(cov))
def tell(o,c,cols):
    for n in (5,9,17):
        for p in ('liq300','liq260','ice240'): s=CR['name%d'%n]==p; d=Y[n][s]-esx(o[n][s])[...,0]-esx(o[n][s])[...,cols]@c; k=s.sum()**.5; print('   %2d %s: left %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f'%(n,p,d[:,0].mean(),d[:,0].std()/k,d[:,1].mean(),d[:,1].std()/k,*rm(d)))
    for k in ('drawn','star','path'):
        for p in ('ice240','liq300'): s=(FO['kind']==k)&(FO['name']==p); d=Y[4][s]-esx(o[4][s])[...,0]-esx(o[4][s])[...,cols]@c; print('   fours',k,p,'left %.4f | %.3f of %.3f | %.3f, mean %+.4f | %+.3f'%(*rm(d),*rm(Y[4][s]),*d.mean(0)))
if __name__=='__main__':
    for nm,mk in (('three atoms (formed on 260 fours)',lambda w:three(w)),('one seat to the end',lambda w:one(w))):
        o=lay(mk); print(nm)
        for tag,S in (('fours',[(4,slice(None))]),('fives',[(5,slice(None))]),('nines',[(9,slice(None))]),('17s',[(17,slice(None))])):
            c,e=fit(S,[4,5,6],o); print('  cubic wanted by',tag,' xxz %+.1f +- %.1f, yyz %+.1f +- %.1f, zzz %+.1f +- %.1f'%tuple(np.ravel(np.column_stack([c,e]))))
        c,e=fit([(4,slice(None)),(5,slice(None))],[4,5,6],o); print('  by both',c.round(1)); tell(o,c,[4,5,6])
        c=np.array([-12.7,-0.04,-5.4]); print('  with the lone water\'s own cubic'); tell(o,c,[4,5,6])
