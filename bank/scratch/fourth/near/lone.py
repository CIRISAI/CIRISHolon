# a lone water's dipole and bending in the functions of its set (the others' functions without their charges), by the mean field: how the strengths of a set of four, or of a crowd of 5, change with the places
import sys,json,time,os
import numpy as np
from pyscf import gto,scf,lib,df
lib.num_threads(1)
B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}
def lone(P,i,H=0.004):
    n=len(P); atoms=[]; basis={}
    for w in range(n):
        for a in range(3): s=('O','H','H')[a]; atoms.append((s if w==i else 'ghost-'+s,tuple(P[w][a])))
    basis={'O':B['O'],'H':B['H'],'ghost-O':B['O'],'ghost-H':B['H']}
    mol=gto.M(atom=atoms,unit='Bohr',basis=basis,verbose=0); O=P[i][0]; mid=(P[i][1]+P[i][2])/2-O; z=mid/np.linalg.norm(mid); x=P[i][1]-P[i][2]; x=x/np.linalg.norm(x); y=np.cross(z,x)
    S=mol.intor('int1e_ovlp'); h0=mol.intor('int1e_kin')+mol.intor('int1e_nuc'); 
    with mol.with_common_orig(O): R=mol.intor('int1e_r',comp=3)
    mf=scf.RHF(mol); mf._eri=mol.intor('int2e',aosym='s8'); mf.conv_tol=1e-11; mf.max_cycle=100
    mf.kernel(); dm=mf.make_rdm1(); e0=mf.e_tot; mu=[];al=[]
    for ax in (x,y,z):
        e=[]
        for sg in (1,-1):
            m2=scf.RHF(mol); m2._eri=mf._eri; m2.conv_tol=1e-11; m2.max_cycle=100; F=sg*H*np.einsum('cij,c->ij',R,ax); m2.get_hcore=lambda *a,F=F:h0+F; m2.kernel(dm0=dm); e.append(m2.e_tot)
        mu.append((e[0]-e[1])/(2*H)); al.append(-(e[0]+e[1]-2*e0)/H**2)
    q=sum(Z*(P[i][a]-O) for a,Z in enumerate((8.,1.,1.))); return [float(-(m)+q@ax) for m,ax in zip(mu,(x,y,z))],[float(v) for v in al]
if __name__=='__main__':
    D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; q=np.load(D+'snap_fours.npz'); rng=np.random.default_rng(5); t0=time.time()
    # check on one of the lone4 rows by hand first: a water alone with no others' functions
    P=q['P'][0,0]; print('no others\' functions',lone(P[:1],0),round(time.time()-t0,1),'s',flush=True); print('its four\'s',lone(P,0),round(time.time()-t0,1),'s',flush=True)
