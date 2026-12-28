# a lone water's dipole and bending in a four's functions with second order beside the mean field (whole energies in fields of 0.004), and the form laid at those strengths on the 840 fours solved so
import sys,json,time,itertools,numpy as np
from pyscf import gto,scf,mp,lib
from pyscf.mp import dfmp2
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *
lib.num_threads(1); B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; A={'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}
def lone(P,i=0,h=0.004):
    Ax=forms.axes(P[i]); X=np.einsum('wax,xc->wac',P-P[i,0],Ax); n=len(P); atoms=[(('O','H','H')[a] if w==i else 'ghost-'+('O','H','H')[a],tuple(X[w,a])) for w in range(n) for a in range(3)]; mol=gto.M(atom=atoms,unit='Bohr',basis={'O':B['O'],'H':B['H'],'ghost-O':B['O'],'ghost-H':B['H']},verbose=0); h0=mol.intor('int1e_kin')+mol.intor('int1e_nuc'); r=mol.intor('int1e_r',comp=3); Z=np.array([8.,1.,1.]); aux={'O':A['O'],'H':A['H'],'ghost-O':A['O'],'ghost-H':A['H']}
    mf=scf.RHF(mol).density_fit(auxbasis=aux); mf.conv_tol=1e-11; mf.kernel(); dm=mf.make_rdm1(); D_=mf.with_df
    def e(F):
        m=scf.RHF(mol).density_fit(); m.with_df=D_; m.conv_tol=1e-11; g=h0+np.einsum('c,cij->ij',F,r); m.get_hcore=lambda *a:g; m.kernel(dm0=dm); p=dfmp2.DFMP2(m); p.with_df=D_; p.kernel(); nu=-Z@(X[i]@F); return np.array([m.e_tot+nu,m.e_tot+p.e_corr+nu])
    e0=e(np.zeros(3)); mu=[];al=[]
    for c in range(3): a,b=e(h*np.eye(3)[c]),e(-h*np.eye(3)[c]); mu.append(-(a-b)/(2*h)); al.append(-(a+b-2*e0)/h**2)
    return np.array([[mu[2][k]]+[al[c][k] for c in range(3)] for k in (0,1)])
q=np.load(D+'snap_fours.npz'); s=np.flatnonzero(np.isfinite(q['second']).all(1)); rng=np.random.default_rng(3); t0=time.time(); V=[]
for i in rng.choice(s,5,replace=False): V.append(lone(q['P'][i,0],int(rng.integers(4)))); print(i,V[-1].round(4).tolist(),round(time.time()-t0),'s',flush=True)
V=np.array(V); m=V.mean(0); print('mean field',m[0].round(4),'with second order',m[1].round(4)); w1=dict(mu=m[0][0],al=tuple(m[0][1:])); w2=dict(mu=m[1][0],al=tuple(m[1][1:])); nm,c=load('os'); P=q['P'][s]; hf=es(q['four'][s]); tot=es(q['four'][s]+q['second'][s]); fac=lambda a,b:((a*b).sum(0)/(a*a).sum(0)).round(3); rm=lambda v:'%.4f|%.3f'%tuple(np.sqrt((v**2).mean(0)))
for t,w,y in (('mean field, its own strengths',w1,hf),('with second order, its own strengths',w2,tot),('with second order, the law\'s strengths',forms.LAW,tot),('mean field, FOUR',forms.FOUR,hf)):
    X=es(np.stack([fourthS(P[:,a],flatS(w,P[:,a]),lambda p,u:parts(p,u,nm)) for a in (0,1)],1)); f=X[:,:,1]+X[:,:,2:]@c; print('%-40s size %s ; two rounds left %s solved over it %s ; the form left %s solved over it %s'%(t,rm(y),rm(y-X[:,:,0]),fac(X[:,:,0],y),rm(y-f),fac(f,y)),flush=True)
