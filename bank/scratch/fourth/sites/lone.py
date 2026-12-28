# the lone water by the mean field: its charge's moments, the field it makes at its neighbours' places, and its straight answer between places (test charge at one place, induced potential at another)
import numpy as np,json,time,sys
from pyscf import gto,scf,lib,ao2mo
import fld; from fld import arm,s_,c_,SO,SH,SJ
lib.num_threads(1); AT=[('O',SO),('H',SH),('H',SJ)]; Z=(8.,1.,1.)
BA={'solves own':{'O':'aug-cc-pvdz','H':'cc-pvdz'},'aug-cc-pvdz':'aug-cc-pvdz','aug-cc-pvtz':'aug-cc-pvtz'}
def solve(b,ghost=()):
    at=list(AT); bas=b
    if len(ghost): at+=[(('ghost-O','ghost-H','ghost-H')[a],tuple(w[a])) for w in ghost for a in range(3)]
    if len(ghost) and isinstance(b,dict): bas={'O':b['O'],'H':b['H'],'ghost-O':gto.basis.load(b['O'],'O'),'ghost-H':gto.basis.load(b['H'],'H')}
    m=gto.M(atom=at,unit='Bohr',basis=bas,verbose=0); f=scf.RHF(m); f=f.density_fit(auxbasis='aug-cc-pvtz-jkfit') if len(ghost) else f; f.conv_tol=1e-11; f.kernel(); return m,f
def moments(m,f):
    D=f.make_rdm1(); r=m.intor('int1e_r'); rr=m.intor('int1e_rr').reshape(3,3,m.nao,m.nao); rrr=m.intor('int1e_rrr').reshape(3,3,3,m.nao,m.nao); N=sum(z*np.array(p) for z,(a,p) in zip(Z,AT)); mu=N-np.einsum('xij,ij->x',r,D); M=sum(z*np.outer(p,p) for z,(a,p) in zip(Z,AT))-np.einsum('xyij,ij->xy',rr,D); O=sum(z*np.einsum('a,b,c->abc',p,p,p) for z,(a,p) in zip(Z,AT))-np.einsum('xyzij,ij->xyz',rrr,D); return mu,M,O
def rinv(m,p):
    with m.with_rinv_origin(p): return m.intor('int1e_rinv')
def pot(m,D,pts,nuc=True):
    v=np.array([-np.einsum('ij,ij->',rinv(m,p),D) for p in pts]); return v+(sum(z/np.linalg.norm(pts-np.array(p),axis=1) for z,(a,p) in zip(Z,AT)) if nuc else 0)
if __name__=='__main__':
    t0=time.time(); out={}
    # neighbours' places round the middle water, in its own frame, from the solved crowds of 5
    P=fld.CR['P5'].mean(1); ax=fld.forms.axes(P)[:,0]; Q=np.einsum('nmac,ncd->nmad',P-P[:,:1,:1],ax); rng=np.random.default_rng(1); nb=Q[:,1:].reshape(-1,3,3); pick=nb[rng.permutation(len(nb))[:60]]; pts=pick.reshape(-1,3); np.save('pts.npy',pts)
    for b in BA:
        m,f=solve(BA[b]); mu,M,O=moments(m,f); D=f.make_rdm1(); print(b,'dipole %.4f; second moments less yy: xx %.4f zz %.4f; third: xxz %.3f yyz %.3f zzz %.3f'%(mu[2],M[0,0]-M[1,1],M[2,2]-M[1,1],O[0,0,2],O[1,1,2],O[2,2,2]),round(time.time()-t0,1),flush=True)
        h=1e-3; V=pot(m,D,pts); E=-np.stack([(pot(m,D,pts+h*e)-pot(m,D,pts-h*e))/(2*h) for e in np.eye(3)],1)
        # the straight answer between places
        C=f.mo_coeff; no=5; e=f.mo_energy; nv=len(e)-no; Co,Cv=C[:,:no],C[:,no:]; g=ao2mo.general(m,(Cv,Co,Cv,Co),compact=False).reshape(nv,no,nv,no); g2=ao2mo.general(m,(Cv,Cv,Co,Co),compact=False).reshape(nv,nv,no,no); A=4*g-g2.transpose(0,2,1,3)-g.transpose(0,3,2,1); A=A.reshape(nv*no,nv*no)+np.diag((e[no:,None]-e[None,:no]).ravel()); Li=np.linalg.cholesky(A)
        tov=lambda X:np.linalg.solve(Li,np.array([(Cv.T@x@Co).ravel() for x in X]).T)      # each operator (acting on an electron) as a vector; the answer between two is 4 a.b
        r=tov(m.intor('int1e_r')); al=4*r.T@r; rr=m.intor('int1e_rr').reshape(3,3,m.nao,m.nao); q=tov([rr[a,b_] for a,b_ in ((0,0),(1,1),(2,2),(0,1),(0,2),(1,2))]); 
        iv=[]
        for p in pts:
            with m.with_rinv_origin(p): iv.append(m.intor('int1e_rinv'))
        v=tov(iv); chi=4*v.T@v; Aq=4*r.T@q; Cq=4*q.T@q; print('   bending',np.round(np.diag(al),3),'dipole with second moments: z with xx yy zz',np.round(Aq[2,:3],2),'x with xz %.2f, y with yz %.2f'%(Aq[0,4],Aq[1,5]),'second with second: xx yy zz',np.round(np.diag(Cq)[:3],1),'xx-yy xx-zz yy-zz',np.round([Cq[0,1],Cq[0,2],Cq[1,2]],1),'xy xz yz',np.round(np.diag(Cq)[3:],1),round(time.time()-t0,1),flush=True)
        out.update({b+' V':V,b+' E':E,b+' chi':chi,b+' al':np.diag(al),b+' Aq':Aq,b+' Cq':Cq,b+' mu':mu,b+' M':M,b+' O':O})
    # moments of a water inside its neighbours' functions
    for i in (0,3,125,150): 
        g=nb.reshape(-1,4,3,3)[i]; m,f=solve(BA['solves own'],g); mu,M,O=moments(m,f); print('with the functions of its 4 neighbours, crowd',i,'dipole %.4f; second moments less yy: xx %.4f zz %.4f; third: xxz %.3f yyz %.3f zzz %.3f'%(mu[2],M[0,0]-M[1,1],M[2,2]-M[1,1],O[0,0,2],O[1,1,2],O[2,2,2]),round(time.time()-t0,1),flush=True)
    np.savez('lone.npz',**out)
    q=0.7952/(2*(arm*c_-fld.seat0)); print('three charges at 0.7952: second moments xx %.4f zz %.4f; third xxz %.3f zzz %.3f'%(2*q*(arm*s_)**2,2*q*((arm*c_)**2-fld.seat0**2),2*q*(arm*s_)**2*arm*c_,2*q*((arm*c_)**3-fld.seat0**3)))
