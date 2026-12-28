# a lone water by the mean field: its own quadrupole and octupole about the seat, and what it answers to a field and to the field's slope (in its own functions, in a four's, in a crowd of five's)
import sys,json,time,itertools,numpy as np
from pyscf import gto,scf,lib
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'); import forms
lib.num_threads(1); D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; A={'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}
def answers(P,i=0):
    t0=time.time(); n=len(P); Ax=forms.axes(P[i]); st=P[i,0]+Ax[:,2]*forms.seat0; X=np.einsum('wax,xc->wac',P-st,Ax)      # all in the water's frame, the seat at nought
    atoms=[(('O','H','H')[a] if w==i else 'ghost-'+('O','H','H')[a],tuple(X[w,a])) for w in range(n) for a in range(3)]; mol=gto.M(atom=atoms,unit='Bohr',basis={'O':B['O'],'H':B['H'],'ghost-O':B['O'],'ghost-H':B['H']},verbose=0); h0=mol.intor('int1e_kin')+mol.intor('int1e_nuc'); r=mol.intor('int1e_r',comp=3); rr=mol.intor('int1e_rr',comp=9).reshape(3,3,mol.nao,mol.nao); Z=np.array([8.,1.,1.]); N=X[i]
    mf=scf.RHF(mol).density_fit(auxbasis={'O':A['O'],'H':A['H'],'ghost-O':A['O'],'ghost-H':A['H']}); mf.conv_tol=1e-11; mf.kernel(); dm=mf.make_rdm1(); e0=mf.e_tot; dfo=mf.with_df
    def e(F,G):       # the energy in the potential -F.r - 1/2 G r r
        F=np.array(F,float); G=np.array(G,float); m2=scf.RHF(mol).density_fit(); m2.with_df=dfo; m2.conv_tol=1e-11; h=h0+np.einsum('c,cij->ij',F,r)+0.5*np.einsum('ab,abij->ij',G,rr); m2.get_hcore=lambda *a:h; m2.kernel(dm0=dm); return m2.e_tot-Z@(N@F)-0.5*np.einsum('a,ax,xy,ay->',Z,N,G,N)
    # first moments from the cloud
    q1=np.einsum('a,ax->x',Z,N)-np.einsum('cij,ji->c',r,dm); q2=np.einsum('a,ax,ay->xy',Z,N,N)-np.einsum('abij,ji->ab',rr,dm); Th=0.5*(3*q2-np.trace(q2)*np.eye(3)); r3=mol.intor('int1e_rrr',comp=27).reshape(3,3,3,mol.nao,mol.nao); q3=np.einsum('a,ax,ay,az->xyz',Z,N,N,N)-np.einsum('abcij,ji->abc',r3,dm); tr=np.einsum('aab->b',q3); d=np.eye(3); Om=0.5*(5*q3-np.einsum('a,bc->abc',tr,d)-np.einsum('b,ca->abc',tr,d)-np.einsum('c,ab->abc',tr,d))
    S={'zz':np.diag([0,-1,1.]),'xx':np.diag([1.,-1,0]),'xz':np.array([[0,0,1],[0,0,0],[1,0,0.]]),'yz':np.array([[0,0,0],[0,0,1],[0,1,0.]]),'xy':np.array([[0,1,0],[1,0,0],[0,0,0.]])}; f0=0.003; g0=0.002; O3=np.zeros((3,3)); o3=np.zeros(3); U=lambda c:np.eye(3)[c]
    al=[-(e(f0*U(c),O3)+e(-f0*U(c),O3)-2*e0)/f0**2 for c in range(3)]; out={}
    for k in S: out['slopes:%s.%s'%(k,k)]=-0.5*(e(o3,g0*S[k])+e(o3,-g0*S[k])-2*e0)/g0**2              # E = ... - d G G
    a,b=S['zz'],S['xx']; out['slopes:zz.xx']=-0.25*(e(o3,g0*(a+b))+e(o3,-g0*(a+b))-e(o3,g0*(a-b))-e(o3,-g0*(a-b)))/g0**2
    for c,k,nm in ((2,'zz','z.zz'),(2,'xx','z.xx'),(0,'xz','x.xz'),(1,'yz','y.yz')): out['slope:'+nm]=-0.25*(e(f0*U(c),g0*S[k])+e(-f0*U(c),-g0*S[k])-e(f0*U(c),-g0*S[k])-e(-f0*U(c),g0*S[k]))/(f0*g0)     # E = ... - c F G
    return dict(mu=q1.tolist(),Th=np.diag(Th).tolist(),Om=[Om[2,2,2],Om[0,0,2],Om[1,1,2]],al=al,resp=out,s=time.time()-t0,nao=mol.nao)
if __name__=='__main__':
    q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); R={}
    k=int(np.flatnonzero((q['kind']=='star'))[0]); R['alone']=answers(q['P'][0,0][:1]); print('alone',R['alone'],flush=True)
    R['four']=answers(q['P'][100,0]); print('four',R['four'],flush=True); R['four2']=answers(q['P'][2000,0],1); print('four2',R['four2'],flush=True); R['five']=answers(z['P5'][0,0]); print('five',R['five'],flush=True); json.dump(R,open(D+'finer.json','w'))
