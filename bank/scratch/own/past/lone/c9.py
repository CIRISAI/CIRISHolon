# the lone water's answer at imaginary beats by the field's own linear answer (every order of the field's, no correlation), and from it C6 and C9 of two and three waters, in one space after another
import numpy as np, sys, time
from pyscf import gto,scf,tdscf
arm,half=1.826444257670242,np.radians(103.93659596153367/2)
u,w=np.polynomial.legendre.leggauss(40); t=(1+u)/2; om=0.6*t/(1-t); dw=0.6*w/2/(1-t)**2
for b in sys.argv[1:]:
    t0=time.time(); mol=gto.M(atom=[['O',(0,0,0)],['H',(arm*np.sin(half),0,arm*np.cos(half))],['H',(-arm*np.sin(half),0,arm*np.cos(half))]],unit='Bohr',basis=b,verbose=0)
    m=scf.RHF(mol); m.conv_tol=1e-11; m.kernel(); A,B=tdscf.TDHF(m).get_ab(); no,nv=A.shape[:2]; n=no*nv; A=A.reshape(n,n); B=B.reshape(n,n)
    D=np.einsum('xpq,pi,qa->xia',mol.intor('int1e_r'),m.mo_coeff[:,:no],m.mo_coeff[:,no:]).reshape(3,n)
    e,v=np.linalg.eigh(A-B); P=(v*np.sqrt(e))@v.T; W2,Z=np.linalg.eigh(P@(A+B)@P); X=D@P@Z
    al=lambda o:4*np.einsum('xn,yn,n->xy',X,X,1/(W2+o*o)); a0=al(0.0); iso=np.array([np.trace(al(o))/3 for o in om])
    print('%-14s %3d functions: still answer %.3f %.3f %.3f (mean %.3f), C6 %.2f, C9 %.1f'%(b,mol.nao,a0[0,0],a0[1,1],a0[2,2],np.trace(a0)/3,3/np.pi*(iso**2@dw),3/np.pi*(iso**3@dw)),round(time.time()-t0,1),'s',flush=True)
