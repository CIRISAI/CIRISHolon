# The Coulomb-only answer of a group of stiff waters. Every water keeps its own five closed shells in its own functions
# (exchange inside the water kept) and feels the nuclei and whole clouds of the others by Coulomb forces alone, solved until
# all agree. Each water's cloud is fitted on its own atoms, so all between waters is q_A M_AB q_B with small blocks.
# All waters are one stiff shape: everything inside a water stands once, in the lone water's own frame and orbitals.
import os,sys,itertools,time
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ[k]='1'
import numpy as np
from pyscf import gto,scf,df,lib
lib.num_threads(1)
PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'; sys.path.insert(0,PACK); import forms
KJ=2625.499639479163; Z=np.array([8.,1.,1.]); arm,s_,c_=forms.arm,forms.s_,forms.c_
BODY=np.array([[0,0,0],[arm*s_,0,arm*c_],[-arm*s_,0,arm*c_]])
BASES={'own':({'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')},{'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}),
       'aug':({'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('aug-cc-pvdz','H')},{'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('aug-cc-pvdz-jkfit','H')})}
def shells(rs,far=(2.6,2.0)):   # points around the body where a neighbour's nuclei and clouds can sit
    k=np.arange(110)+0.5; ph=np.arccos(1-2*k/110); th=np.pi*(1+5**0.5)*k; u=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1); G=np.concatenate([r*u for r in rs]); d=np.linalg.norm(G[:,None]-BODY[None],axis=2); return G[(d[:,0]>=far[0]-1e-9)&(d[:,1]>=far[1])&(d[:,2]>=far[1])]
class Water:
    def __init__(s,name='own',lam=1e4,exact=True,nr=(2.6,3.2,4.0,5.0,6.5,8.5,12.0,20.0)):
        s.basis,s.aux=BASES[name]; at=[(('O','H','H')[a],tuple(BODY[a])) for a in range(3)]
        s.mol=m=gto.M(atom=at,unit='Bohr',basis=s.basis,verbose=0); s.amol=a=gto.M(atom=at,unit='Bohr',basis=s.aux,verbose=0,spin=None) ; n=m.nao; s.na=na=a.nao; s.nq=na+3
        T3=df.incore.aux_e2(m,a,'int3c2e',aosym='s1').reshape(n*n,na); J=a.intor('int2c2e'); B=np.linalg.solve(J,T3.T).T; eri=(T3@B.T).reshape(n,n,n,n); eri=0.5*(eri+eri.transpose(2,3,0,1))
        if lam: g=gto.fakemol_for_charges(shells(nr)); wt=np.sqrt(lam/len(g._bas)); GT=wt*df.incore.aux_e2(m,g,'int3c2e',aosym='s1').reshape(n*n,-1); AT=wt*gto.mole.intor_cross('int2c2e',a,g); B=np.linalg.solve(J+AT@AT.T,(T3+GT@AT.T).T).T; s.out=np.abs(B@AT-GT).max()/wt      # the fitted cloud also keeps its pull outside the water
        if exact: eri=m.intor('int2e',aosym='s1').reshape(n,n,n,n)
        S=m.intor('int1e_ovlp'); h=m.intor('int1e_kin')+m.intor('int1e_nuc'); f=scf.RHF(m); f._eri=eri; f.get_jk=lambda mol=None,dm=None,hermi=1,with_j=True,with_k=True,omega=None:(np.einsum('ijkl,...kl->...ij',eri,np.asarray(dm)),np.einsum('ikjl,...kl->...ij',eri,np.asarray(dm))); f.conv_tol=1e-13; f.conv_tol_grad=1e-9; f.kernel(); assert f.converged
        C=f.mo_coeff; s.e0=f.e_tot; s.C=C; s.n=N=C.shape[1]; s.no=5; s.nv=N-5; s.eps=f.mo_energy
        E4=np.einsum('ijkl,ip->pjkl',eri,C,optimize=True); E4=np.einsum('pjkl,jq->pqkl',E4,C,optimize=True); E4=np.einsum('pqkl,kr->pqrl',E4,C,optimize=True); E4=np.einsum('pqrl,ls->pqrs',E4,C,optimize=True)
        W=E4-0.25*(E4.transpose(0,2,1,3)+E4.transpose(0,2,3,1))          # G_pq = W_pq,rs D_rs
        s.B=np.einsum('ijP,ip,jq->pqP',B.reshape(n,n,na),C,C,optimize=True); s.i,s.j=np.tril_indices(N); w=np.where(s.i==s.j,1.0,2.0); s.w=w
        s.Wp=W[s.i,s.j][:,s.i,s.j]; s.Bp=s.B[s.i,s.j]                     # packed; the sum over a packed D carries w
        o,v=slice(0,5),slice(5,N); H=2*(W[v,o][:,:,v,o]+W[v,o][:,:,o,v].transpose(0,1,3,2)).reshape(s.nv*5,s.nv*5); H[np.diag_indices(s.nv*5)]+=(s.eps[5:,None]-s.eps[None,:5]).ravel(); s.H=H; s.Hi=np.linalg.inv(H)
        s.c0=2*np.einsum('iiP->P',s.B[:5,:5]); s.q0=np.concatenate([-s.c0,Z])
        r=m.intor('int1e_r',comp=3); s.r=np.einsum('xij,ip,jq->xpq',r,C,C,optimize=True)
    def rot(s,R):            # the fitted functions of a water whose axes are the columns of R: lab functions times rot = own-frame ones
        return gto.mole.ao_rotation_matrix(s.amol,R).T
    def blocks(s,P):         # M'_AB between all waters of P (m,3,3), in own frames; own blocks zero
        m=len(P); a=gto.M(atom=[(('O','H','H')[k],tuple(P[w][k])) for w in range(m) for k in range(3)],unit='Bohr',basis=s.aux,verbose=0,spin=None); nu=gto.fakemol_for_charges(P.reshape(-1,3)); tot=a+nu; M=tot.intor('int2c2e',hermi=1); na=s.na; nq=s.nq; Ax=forms.axes(P)
        ix=np.concatenate([np.concatenate([np.arange(na)+w*na,np.arange(3)+m*na+3*w]) for w in range(m)]); M=M[ix][:,ix]
        U=np.zeros((m,nq,nq)); U[:,na:,na:]=np.eye(3)
        for w in range(m): U[w,:na,:na]=s.rot(Ax[w])
        M=M.reshape(m,nq,m,nq); M=np.einsum('awbv,awx->axbv',M,U,optimize=True); M=np.einsum('axbv,bvy->axby',M,U,optimize=True); M=M.transpose(0,2,1,3).copy()
        for w in range(m): M[w,w]=0
        return M
    def dD(s,X):             # packed change of the cloud's matrix from the lone water's
        k=X.shape[0]; I=np.eye(5); Si=np.linalg.inv(I+np.matmul(X.transpose(0,2,1),X)); XS=np.matmul(X,Si); D=np.empty((k,s.n,s.n)); D[:,:5,:5]=2*(Si-I); D[:,5:,:5]=2*XS; D[:,:5,5:]=2*XS.transpose(0,2,1); D[:,5:,5:]=2*np.matmul(XS,X.transpose(0,2,1)); return D[:,s.i,s.j]
    def solve(s,M,sets,tol=1e-6,most=60,say=None,Fext=None):
        'M: blocks (g, m,m,nq,nq) or (m,m,nq,nq); sets: list of tuples of waters (with a leading group number if M has 5 axes). Energies (hartree) beside the lone waters\', and the first-order energy of the frozen clouds'
        if M.ndim==4: M=M[None]; sets=[(0,t) for t in sets]
        rows=[(k,g,a) for k,(g,t) in enumerate(sets) for a in t]; ks=np.array([r[0] for r in rows]); nW=len(rows); ns=len(sets); start=np.flatnonzero(np.r_[True,ks[1:]!=ks[:-1]]); pos={(r[0],r[2]):i for i,r in enumerate(rows)}
        by={}
        for k,(g,t) in enumerate(sets):
            for a in t:
                for b in t:
                    if a!=b: by.setdefault((g,a,b),([],[])); by[g,a,b][0].append(pos[k,a]); by[g,a,b][1].append(pos[k,b])
        by=[(g,a,b,np.array(x),np.array(y)) for (g,a,b),(x,y) in by.items()]
        def field(Q):
            V=np.zeros_like(Q)
            for g,a,b,x,y in by: V[x]+=Q[y]@M[g,b,a]
            return V
        na=s.na; Q0=np.broadcast_to(s.q0,(nW,s.nq)); V0=field(np.array(Q0)); e1=0.5*np.add.reduceat((V0*Q0).sum(1),start); X=np.zeros((nW,s.nv,5)); hist=[]; F0=np.diag(s.eps)[s.i,s.j]
        X=-((-(V0[:,:na]@s.Bvo.T))@s.Hi).reshape(nW,s.nv,5) if hasattr(s,'Bvo') else X
        for it in range(most):
            d=s.dD(X); dw=d*s.w; Q=np.array(Q0); Q[:,:na]-=dw@s.Bp; V=field(Q); G=dw@s.Wp; Fp=F0+G-V[:,:na]@s.Bp.T
            E=np.add.reduceat((dw*(F0+0.5*G)).sum(1)+0.5*(V*Q).sum(1),start)
            F=np.empty((nW,s.n,s.n)); F[:,s.i,s.j]=Fp; F[:,s.j,s.i]=Fp; r=F[:,5:,:5]+np.matmul(F[:,5:,5:],X)-np.matmul(X,F[:,:5,:5])-np.matmul(X,np.matmul(F[:,:5,5:],X)); err=np.abs(r).max()
            if say: say(it,'%.2e'%err)
            if err<tol: break
            p=(r.reshape(nW,-1)@s.Hi); hist.append((X.reshape(nW,-1),r.reshape(nW,-1),p)); hist=hist[-7:]; K=len(hist); A=np.zeros((ns,K+1,K+1))
            for i in range(K):
                for j in range(i+1): A[:,i,j]=A[:,j,i]=np.add.reduceat((hist[i][1]*hist[j][2]).sum(1),start)
            sc=np.maximum(np.einsum('kii->ki',A[:,:K,:K]).max(1),1e-300); A[:,:K,:K]/=sc[:,None,None]; A[:,:K,:K]+=1e-13*np.eye(K); A[:,K,:K]=1; A[:,:K,K]=1; b=np.zeros((ns,K+1,1)); b[:,K]=1; a=np.linalg.solve(A,b)[:,:K,0][ks]; X=sum(a[:,i:i+1]*(hist[i][0]-hist[i][2]) for i in range(K)).reshape(nW,s.nv,5)
        else: raise RuntimeError('not solved %.1e'%err)
        s.last=dict(X=X,Q=Q,V=V,rows=rows,it=it); return E,e1
    def lone(s,h=0.002):     # dipole and bending of the lone water in its own functions, by its own answer to an even field
        mu=np.array([(Z*BODY[:,x]).sum()-2*np.trace(s.r[x][:5,:5]) for x in range(3)]); al=[]
        for x in range(3): f=s.r[x][5:,:5].ravel(); al.append(4*f@s.Hi@f)
        return mu,np.array(al)
if __name__=='__main__':
    for name in ('own','aug'):
        w=Water(name); mu,al=w.lone(); print(name,'functions',w.n,'fitting',w.na,'energy %.6f'%w.e0,'dipole',np.round(mu,5),'bending',np.round(al,3))
