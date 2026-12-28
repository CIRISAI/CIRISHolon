# checks of the engine against pyscf by hand: (1) lone water; (2) first-order Coulomb energy of two frozen clouds, full integrals; (3) one pair and one three solved with full integrals between waters
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from engine import *
z=forms.crowds(); P=z['P17'][0][0]
d=np.linalg.norm(P[:,1]-P[:,0],axis=1); print('arms',d.min(),d.max(),'forms.arm',arm,'angle cos',((P[:,1]-P[:,0])*(P[:,2]-P[:,0])).sum(1)[:3]/arm**2,(c_**2-s_**2))
for name in ('own','aug'):
    t=time.time(); w=Water(name); mu,al=w.lone(); print(name,'functions',w.n,'fitting',w.na,'energy %.6f'%w.e0,'dipole',np.round(mu,5),'bending',np.round(al,3),round(time.time()-t,2),'s')
    m=gto.M(atom=[(('O','H','H')[a],tuple(BODY[a])) for a in range(3)],unit='Bohr',basis=w.basis,verbose=0); f=scf.RHF(m).run(conv_tol=1e-12); print('   exact integrals: energy %.6f dipole'%f.e_tot,f.dip_moment(unit='AU',verbose=0))
    P2=P[[0,1,2]]; t=time.time(); M=w.blocks(P2); print('   blocks',round(time.time()-t,2),'s'); sets=[(0,1),(0,2),(1,2),(0,1,2)]; t=time.time(); E,e1=w.solve(M,sets,tol=1e-8,say=lambda *a:print('   ',*a) if name=='own' else None); print('   solve',round(time.time()-t,3),'s'); print('   first order',e1*KJ,'whole',E*KJ,'by the clouds\' answer',(E-e1)*KJ)
    # by hand with full integrals
    ms=[gto.M(atom=[(('O','H','H')[a],tuple(q[a])) for a in range(3)],unit='Bohr',basis=w.basis,verbose=0) for q in P2]; dm0=[]; h=[]; V=[]
    for q,mm in zip(P2,ms):
        ff=scf.RHF(mm); ff.conv_tol=1e-12; ff.kernel(); dm0.append(ff.make_rdm1()); h.append(ff.get_hcore())
    whole=ms[0]+ms[1]+ms[2]; n=w.mol.nao; eri=whole.intor('int2e',aosym='s8'); from pyscf import ao2mo
    def J(D,a,b):      # the pull of cloud D on water b's functions at a
        Dm=np.zeros((3*n,3*n)); Dm[b*n:b*n+n,b*n:b*n+n]=D; j=scf.hf.dot_eri_dm(eri,Dm,hermi=1,with_k=False)[0]; return j[a*n:a*n+n,a*n:a*n+n]
    def nuc(a,b):
        v=0
        for q,zz in zip(P2[b],Z):
            with ms[a].with_rinv_origin(q): v=v-zz*ms[a].intor('int1e_rinv')
        return v
    N={(a,b):nuc(a,b) for a in range(3) for b in range(3) if a!=b}; nn={(a,b):sum(Z[i]*Z[j]/np.linalg.norm(P2[a][i]-P2[b][j]) for i in range(3) for j in range(3)) for a in range(3) for b in range(3) if a!=b}
    def e12(D,a,b): return nn[a,b]+np.sum(D[a]*N[a,b])+np.sum(D[b]*N[b,a])+np.sum(D[a]*J(D[b],a,b))
    print('   by hand, first order',[round(e12(dm0,a,b)*KJ,6) for a,b in ((0,1),(0,2),(1,2))])
    def by(s):
        D=list(dm0); E_=0
        for it in range(40):
            Eo=E_; own=0
            for a in s:
                F=scf.RHF(ms[a]); hh=h[a]+sum(N[a,b]+J(D[b],a,b) for b in s if b!=a); F.get_hcore=lambda *q,hh=hh:hh; F.conv_tol=1e-12; F.kernel(D[a]); D[a]=F.make_rdm1()
            E_=0
            for a in s: g=scf.RHF(ms[a]); vh=g.get_veff(ms[a],D[a]); E_+=np.sum(D[a]*h[a])+0.5*np.sum(D[a]*vh)+ms[a].energy_nuc()-f.e_tot
            E_+=sum(e12(D,a,b) for a,b in itertools.combinations(s,2))
            if abs(E_-Eo)<1e-10: break
        return E_*KJ
    t=time.time(); print('   by hand, whole',[round(by(s),6) for s in sets],round(time.time()-t,1),'s',flush=True)
