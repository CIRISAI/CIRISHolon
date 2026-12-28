# The Coulomb-only answer of a group of stiff waters (Hartree between waters, mean field with exchange inside each).
# Every water keeps its own five closed shells in its own functions and feels the nuclei and whole clouds of the others by
# Coulomb forces alone, solved until all agree. Waters whose oxygens are nearer than CUT bohr: exact integrals between their
# functions; farther ones: each cloud fitted on its own atoms with its pull outside the water kept (Water(...).far).
import os,sys,itertools,time
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ[k]='1'
import numpy as np
from pyscf import gto,scf,df,lib
lib.num_threads(1)
PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'; sys.path.insert(0,PACK); import forms
KJ=2625.499639479163; Z=np.array([8.,1.,1.]); arm,s_,c_=forms.arm,forms.s_,forms.c_; CUT=9.5
BODY=np.array([[0,0,0],[arm*s_,0,arm*c_],[-arm*s_,0,arm*c_]]); L_=lambda n,m=None:{'O':gto.basis.load(n,'O'),'H':gto.basis.load(m or n,'H')}
BASES={'own':L_('aug-cc-pvdz','cc-pvdz'),'aug':L_('aug-cc-pvdz')}
def shells(rs):
    k=np.arange(110)+0.5; ph=np.arccos(1-2*k/110); th=np.pi*(1+5**0.5)*k; u=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1); return np.concatenate([r*u for r in rs])
_pt=np.random.default_rng(0).normal(size=(60,3)); _at={}
def turn(mol,A):         # the functions of a body whose axes are the columns of A, as sums of the lab's functions of the same shells: lab functions times turn = the body's own
    U=np.zeros((mol.nao,mol.nao)); D={}; k=0
    for i in range(mol.nbas):
        l=mol.bas_angular(i)
        if l not in D:
            if l not in _at: _at[l]=gto.M(atom=[('He',(0,0,0))],basis={'He':[[l,[0.4,1.0]]]},verbose=0,unit='Bohr')
            f=lambda x:_at[l].eval_gto('GTOval_sph',x); D[l]=np.linalg.lstsq(f(_pt),f(_pt@A),rcond=None)[0]
        for _ in range(mol.bas_nctr(i)): U[k:k+2*l+1,k:k+2*l+1]=D[l]; k+=2*l+1
    return U
class Water:
    def __init__(s,name='own',aux='aug-cc-pvtz-jkfit',lam=1e6,nr=(4.5,5.5,6.5,8.0,10.0,14.0,20.0),eta=0.0,xch=0.0,both=False):
        s.name=name; s.eta=eta; s.xch=xch; s.both=both; s.basis=BASES[name]; s.aux=L_(aux); at=[(('O','H','H')[a],tuple(BODY[a])) for a in range(3)]
        s.mol=m=gto.M(atom=at,unit='Bohr',basis=s.basis,verbose=0); s.amol=a=gto.M(atom=at,unit='Bohr',basis=s.aux,verbose=0); s.n=n=m.nao; s.na=na=a.nao; s.nb=m.nbas; s.no=5; s.nv=n-5
        eri=m.intor('int2e',aosym='s1').reshape(n,n,n,n); f=scf.RHF(m); f.conv_tol=1e-13; f.conv_tol_grad=1e-9; f.kernel(); assert f.converged; s.C=C=f.mo_coeff; s.e0=f.e_tot; s.eps=f.mo_energy
        E4=np.einsum('ijkl,ip->pjkl',eri,C,optimize=True); E4=np.einsum('pjkl,jq->pqkl',E4,C,optimize=True); E4=np.einsum('pqkl,kr->pqrl',E4,C,optimize=True); E4=np.einsum('pqrl,ls->pqrs',E4,C,optimize=True); W=E4-0.25*(E4.transpose(0,2,1,3)+E4.transpose(0,2,3,1))
        s.i,s.j=np.tril_indices(n); s.w=np.where(s.i==s.j,1.0,2.0); s.Wp=W[s.i,s.j][:,s.i,s.j]
        o,v=slice(0,5),slice(5,n); H=2*(W[v,o][:,:,v,o]+W[v,o][:,:,o,v].transpose(0,1,3,2)).reshape(s.nv*5,s.nv*5); H[np.diag_indices(s.nv*5)]+=(s.eps[5:,None]-s.eps[None,:5]).ravel(); s.H=H; s.Hi=np.linalg.inv(H)
        T3=df.incore.aux_e2(m,a,'int3c2e',aosym='s1').reshape(n*n,na); J=a.intor('int2c2e'); g=gto.fakemol_for_charges(shells(nr)); wt=np.sqrt(lam/g.natm); GT=wt*df.incore.aux_e2(m,g,'int3c2e',aosym='s1').reshape(n*n,-1); AT=wt*gto.mole.intor_cross('int2c2e',a,g); B=np.linalg.solve(J+AT@AT.T,(T3+GT@AT.T).T).T.reshape(n,n,na)
        s.B=np.einsum('ijP,ip,jq->pqP',B,C,C,optimize=True); s.Bp=s.B[s.i,s.j]; s.q0=np.concatenate([-2*np.einsum('iiP->P',s.B[:5,:5]),Z]); s.nq=na+3
        r=m.intor('int1e_r',comp=3); s.r=np.einsum('xij,ip,jq->xpq',r,C,C,optimize=True); s.D0=2*C[:,:5]@C[:,:5].T; s.F0=np.diag(s.eps)[s.i,s.j]; lam_=np.where(np.arange(n)<5,-s.eps,0.5); s.Qd=C@np.diag(lam_)@C.T@m.intor('int1e_ovlp')
        s.mu=np.array([(Z*BODY[:,x]).sum()-2*np.trace(s.r[x][:5,:5]) for x in range(3)]); s.al=np.array([4*s.r[x][5:,:5].ravel()@s.Hi@s.r[x][5:,:5].ravel() for x in range(3)])
        s.w_=dict(mu=float(s.mu[2]),al=tuple(float(q) for q in s.al))
    def dD(s,X):
        k=X.shape[0]; I=np.eye(5); Si=np.linalg.inv(I+np.matmul(X.transpose(0,2,1),X)); XS=np.matmul(X,Si); D=np.empty((k,s.n,s.n)); D[:,:5,:5]=2*(Si-I); D[:,5:,:5]=2*XS; D[:,:5,5:]=2*XS.transpose(0,2,1); D[:,5:,5:]=2*np.matmul(XS,X.transpose(0,2,1)); return D
    def crowd(s,P,cut=CUT):  # what stands between the waters of P (m,3,3)
        m=len(P); n=s.n; g=dict(P=P,m=m); Ax=forms.axes(P); R=[turn(s.mol,A) for A in Ax]; g['T']=T=np.stack([r@s.C for r in R]); D0=np.stack([r@s.D0@r.T for r in R])[:,s.i,s.j]*s.w; mol=gto.M(atom=[(('O','H','H')[k],tuple(P[a][k])) for a in range(m) for k in range(3)],unit='Bohr',basis=s.basis,verbose=0); nb=s.nb
        dist=np.linalg.norm(P[:,None,0]-P[None,:,0],axis=2); v0=np.zeros((m,m,len(s.i))); e1=np.zeros((m,m)); I={}; pk=lambda V,a:(T[a].T@V@T[a])[s.i,s.j]; un=lambda v:lib.unpack_tril(v)
        nuc=np.zeros((m,m,len(s.i))); G=P.reshape(-1,3)     # the nuclei of b at the functions of a, in a's frame
        for a in range(m): q=np.einsum('ki,ij->kj',G-P[a][0],Ax[a]); t=df.incore.aux_e2(s.mol,gto.fakemol_for_charges(q),'int3c2e',aosym='s1'); t=-(t*np.tile(Z,m)).reshape(n,n,m,3).sum(3); t=np.einsum('ijb,ip,jq->bpq',t,s.C,s.C,optimize=True); nuc[a]=t[:,s.i,s.j]
        far=[]; vd=np.zeros_like(v0); ed=np.zeros((m,m))
        for a in range(m):
            for b in range(a+1,m):
                zz=(Z[:,None]*Z[None]/np.linalg.norm(P[a][:,None]-P[b][None],axis=2)).sum()
                if dist[a,b]<cut:
                    x=mol.intor('int2e',aosym='s4',shls_slice=(a*nb,a*nb+nb,a*nb,a*nb+nb,b*nb,b*nb+nb,b*nb,b*nb+nb));
                    if s.eta: S=mol.intor('int1e_ovlp',shls_slice=(a*nb,a*nb+nb,b*nb,b*nb+nb)); i,j=s.i,s.j; x=x+s.eta*0.25*(S[i][:,i]*S[j][:,j]+S[i][:,j]*S[j][:,i])
                    if s.both: S=mol.intor('int1e_ovlp',shls_slice=(a*nb,a*nb+nb,b*nb,b*nb+nb)); i,j=s.i,s.j; qa=R[a]@s.Qd@R[a].T; qb=R[b]@s.Qd@R[b].T; r=0.5*(S@qb+qa.T@S); y=0.125*(r[i][:,i]*S[j][:,j]+S[i][:,i]*r[j][:,j]+r[i][:,j]*S[j][:,i]+S[i][:,j]*r[j][:,i]); g.setdefault('Id',{})[a,b]=y; vd[a,b]=pk(un(y@D0[b]),a); vd[b,a]=pk(un(D0[a]@y),b); ed[a,b]=ed[b,a]=2*vd[a,b][(s.i==s.j)&(s.i<5)].sum()
                    if s.xch: q=mol.intor('int2e',aosym='s1',shls_slice=(a*nb,a*nb+nb,b*nb,b*nb+nb,a*nb,a*nb+nb,b*nb,b*nb+nb)).reshape(n,n,n,n); i,j=s.i,s.j; q=q.transpose(0,2,1,3); x=x-s.xch*0.25*(q[i,j][:,i,j]+q[i,j][:,j,i])
                    I[a,b]=x; v0[a,b]=nuc[a,b]+pk(un(x@D0[b]),a); v0[b,a]=nuc[b,a]+pk(un(D0[a]@x),b); occ=(s.i==s.j)&(s.i<5); e1[a,b]=e1[b,a]=zz+2*v0[a,b][occ].sum()+2*nuc[b,a][occ].sum()
                else: far.append((a,b))
        g.update(I=I,far=far); M=None
        if far:
            am=gto.M(atom=[(('O','H','H')[k],tuple(P[a][k])) for a in range(m) for k in range(3)],unit='Bohr',basis=s.aux,verbose=0); nu=gto.fakemol_for_charges(P.reshape(-1,3)); tot=am+nu; M=tot.intor('int2c2e',hermi=1); na,nq=s.na,s.nq; ix=np.concatenate([np.concatenate([np.arange(na)+a*na,np.arange(3)+m*na+3*a]) for a in range(m)]); M=M[ix][:,ix].reshape(m,nq,m,nq).transpose(0,2,1,3); U=np.zeros((m,nq,nq)); U[:,na:,na:]=np.eye(3)
            for a in range(m): U[a,:na,:na]=turn(s.amol,Ax[a])
            K={}
            for a,b in far:
                x=U[a].T@M[a,b]@U[b]; K[a,b]=x; p=x@s.q0; v0[a,b]=-s.Bp@p[:na]; r=s.q0@x; v0[b,a]=-s.Bp@r[:na]; e1[a,b]=e1[b,a]=s.q0@p
            g['K']=K
        g['v0']=v0; g['e1']=e1; g['vd']=vd; g['ed']=ed; return g
    def mix(s,g,k):          # the same crowd with a push of strength k
        return g if k==0 else dict(g,I={p:g['I'][p]+k*g['Id'][p] for p in g['I']},v0=g['v0']+k*g['vd'],e1=g['e1']+k*g['ed'])
    def solve(s,gs,sets,tol=1e-6,most=40,say=None):
        'gs: list of crowds (from crowd); sets: list of (which crowd, tuple of waters). Energies beside the lone waters\' (hartree), first-order part'
        rows=[(k,g,a) for k,(g,t) in enumerate(sets) for a in t]; ks=np.array([r[0] for r in rows]); nW=len(rows); ns=len(sets); start=np.flatnonzero(np.r_[True,ks[1:]!=ks[:-1]]); pos={(r[0],r[2]):i for i,r in enumerate(rows)}; T=np.stack([gs[g]['T'][a] for _,g,a in rows]); by={}; e1=np.zeros(ns); V0=np.zeros((nW,len(s.i)))
        for k,(g,t) in enumerate(sets):
            for a in t:
                for b in t:
                    if a!=b: r=by.setdefault((g,a,b),([],[])); r[0].append(pos[k,a]); r[1].append(pos[k,b]); V0[pos[k,a]]+=gs[g]['v0'][a,b]; e1[k]+=0.5*gs[g]['e1'][a,b]
        near=[(gs[g]['I'][min(a,b),max(a,b)],a<b,np.array(x),np.array(y)) for (g,a,b),(x,y) in by.items() if (min(a,b),max(a,b)) in gs[g]['I']]; far=[(gs[g]['K'][min(a,b),max(a,b)],a<b,np.array(x),np.array(y)) for (g,a,b),(x,y) in by.items() if (min(a,b),max(a,b)) not in gs[g]['I']]; Tt=T.transpose(0,2,1); na=s.na; hist=[]
        FF=np.empty((nW,s.n,s.n)); X=None
        for it in range(most):
            if X is None: V0u=np.empty((nW,s.n,s.n)); V0u[:,s.i,s.j]=V0; V0u[:,s.j,s.i]=V0; X=-(V0u[:,5:,:5].reshape(nW,-1)@s.Hi).reshape(nW,s.nv,5)
            D=s.dD(X); dw=D[:,s.i,s.j]*s.w; dl=np.matmul(np.matmul(T,D),Tt)[:,s.i,s.j]*s.w; Vl=np.zeros_like(dl)
            for x,up,p,q in near: Vl[p]+=(dl[q]@x.T if up else dl[q]@x)
            tmp=np.empty((nW,s.n,s.n)); tmp[:,s.i,s.j]=Vl; tmp[:,s.j,s.i]=Vl; V=np.matmul(np.matmul(Tt,tmp),T)[:,s.i,s.j]
            if far:
                Q=-dw@s.Bp; U=np.zeros_like(Q)
                for x,up,p,q in far: U[p]+=(Q[q]@x[:na,:na].T if up else Q[q]@x[:na,:na])
                V=V-U@s.Bp.T
            G=dw@s.Wp; Fp=s.F0+G+V0+V; E=e1+np.add.reduceat((dw*(s.F0+0.5*G+V0+0.5*V)).sum(1),start); FF[:,s.i,s.j]=Fp; FF[:,s.j,s.i]=Fp; F=FF; r=F[:,5:,:5]+np.matmul(F[:,5:,5:],X)-np.matmul(X,F[:,:5,:5])-np.matmul(X,np.matmul(F[:,:5,5:],X)); err=np.abs(r).max()
            if say: say(it,'%.2e'%err)
            if err<tol: break
            p=(r.reshape(nW,-1)@s.Hi); hist.append((X.reshape(nW,-1),r.reshape(nW,-1).copy(),p)); hist=hist[-7:]; K=len(hist); A=np.zeros((ns,K+1,K+1))
            for i in range(K):
                for j in range(i+1): A[:,i,j]=A[:,j,i]=np.add.reduceat((hist[i][1]*hist[j][2]).sum(1),start)
            sc=np.maximum(np.einsum('kii->ki',A[:,:K,:K]).max(1),1e-300); A[:,:K,:K]/=sc[:,None,None]; A[:,:K,:K]+=1e-13*np.eye(K); A[:,K,:K]=1; A[:,:K,K]=1; b=np.zeros((ns,K+1,1)); b[:,K]=1; a=np.linalg.solve(A,b)[:,:K,0][ks]; X=sum(a[:,i:i+1]*(hist[i][0]-hist[i][2]) for i in range(K)).reshape(nW,s.nv,5)
        else: raise RuntimeError('not solved %.1e'%err)
        s.last=dict(X=X,D=D,rows=rows,it=it); return E,e1
    def past(s,P,cut=CUT,g=None):   # water 0's fours and more, exactly as the solves form it; also its pairs' and threes' answers beyond first order
        n=len(P)-1; g=s.crowd(P,cut) if g is None else g; pr=list(itertools.combinations(range(n+1),2)); T=[(0,)+t for t in itertools.combinations(range(1,n+1),2)]; whole=[tuple(range(n+1)),tuple(range(1,n+1))]; E,e1=s.solve([g],[(0,t) for t in pr+T+whole]); A=(E-e1)*KJ; e2=dict(zip(pr,A[:len(pr)])); e3=np.array([A[len(pr)+k]-e2[t[0],t[1]]-e2[t[0],t[2]]-e2[t[1],t[2]] for k,t in enumerate(T)]); two=np.array([e2[0,j] for j in range(1,n+1)])
        return dict(past=A[-2]-A[-1]-two.sum()-e3.sum(),pairs=two,triples=e3.sum(),whole=A[-2],rest=A[-1],first=e1[-2]*KJ,threes=e3,D=s.dip())
    def dip(s):              # dipoles that the waters of the last-but-one set carry beyond their own, in their own frames
        r=s.last['rows']; k=max(q[0] for q in r)-1; sel=[i for i,q in enumerate(r) if q[0]==k]; return np.array([[-(s.last['D'][i]*s.r[x]).sum() for x in range(3)] for i in sel])
    def fours(s,Ps,cut=1e9,gs=None): # the four-body part of a list of fours (k,4,3,3); also their threes and pairs
        c=[t for k in (2,3,4) for t in itertools.combinations(range(4),k)]; gs=[s.crowd(P,cut) for P in Ps] if gs is None else gs; E,e1=s.solve(gs,[(g,t) for g in range(len(gs)) for t in c]); A=((E-e1)*KJ).reshape(len(gs),len(c)); two=A[:,:6]; three=A[:,6:10]; p={t:i for i,t in enumerate(c)}; e3=np.stack([three[:,k]-sum(two[:,p[t]] for t in itertools.combinations(c[6+k],2)) for k in range(4)],1); return A[:,10]-two.sum(1)-e3.sum(1),e3,two,(e1*KJ).reshape(len(gs),len(c))[:,:6]
