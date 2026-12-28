# C9 of three waters as they stand, each water's answer at imaginary beats taken in all three waters' functions (the field's own linear answer): how much a wider space adds to the small one
import sys,json,time,numpy as np
from pyscf import gto,scf,tdscf
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; u,w=np.polynomial.legendre.leggauss(16); t=(1+u)/2; om=0.6*t/(1-t); dw=0.6*w/2/(1-t)**2
L=json.load(open(D+'wide3.json')); K,N,MAX=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); BS=[b.split('/') for b in sys.argv[4:]]
def answer(x,a,bo,bh,alone=False):
    at=[[('' if q==a else 'ghost-')+'OHH'[k],tuple(x[q][k])] for q in ([a] if alone else range(3)) for k in range(3)]; mol=gto.M(atom=at,unit='Bohr',basis={'O':bo,'H':bh,'ghost-O':gto.basis.load(bo,'O'),'ghost-H':gto.basis.load(bh,'H')},verbose=0,max_memory=6000)
    m=scf.RHF(mol); m.conv_tol=1e-10; m.kernel(); A,B=tdscf.TDHF(m).get_ab(); no,nv=A.shape[:2]; n=no*nv; A=A.reshape(n,n); B=B.reshape(n,n); X0=np.einsum('xpq,pi,qa->xia',mol.intor('int1e_r'),m.mo_coeff[:,:no],m.mo_coeff[:,no:]).reshape(3,n)
    # al(i o) = 4 d (A-B) [ (A+B)(A-B) + o^2 ]^-1 d : solved at each beat by one symmetric form
    P=np.linalg.cholesky(A-B); H=P.T@(A+B)@P; e,v=np.linalg.eigh(H); Y=X0@P@v; return np.array([4*np.einsum('xn,xn,n->',Y,Y,1/(e+o*o))/3 for o in list(om)+[0.0]])
for i,p in enumerate(L[:MAX]):
    if i%N!=K: continue
    x=np.array(p['x']).reshape(3,3,3); o=x[:,0]*0.529177210903; s=sorted(np.linalg.norm(o[a]-o[b]) for a,b in ((0,1),(0,2),(1,2))); out=[]
    for bo,bh in BS:
        t0=time.time(); a=[answer(x,q,bo,bh) for q in range(3)]; out.append((3/np.pi*(np.prod([q[:-1] for q in a],0)@dw),np.mean([q[-1] for q in a]),time.time()-t0))
    print(p['id'],'sides %.2f %.2f %.2f'%tuple(s),' '.join('%s/%s C9 %.1f still %.3f (%.0f s)'%(b[0][4:],b[1][4:],*q) for b,q in zip(BS,out)),'ratios',' '.join('%.4f'%(q[0]/out[0][0]) for q in out[1:]),flush=True)
