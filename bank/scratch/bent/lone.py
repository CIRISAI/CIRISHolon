# a lone water in a uniform field, mean field: its energy beyond the straight answer (cubic and quartic), in several spaces; axes x along H-H, y the normal, z the bisector (oxygen towards the hydrogens)
import numpy as np,itertools,json,time
from pyscf import gto,scf,lib
lib.num_threads(1); arm,s,c=1.826444257670242,0.78766998466527,0.6160973910490234
AT=[('O',(0,0,0)),('H',(arm*s,0,arm*c)),('H',(-arm*s,0,arm*c))]
def en(basis,F,mol={}):
    if basis not in mol:
        b={'crowd':{'O':'aug-cc-pvdz','H':'cc-pvdz'}}.get(basis,basis); m=gto.M(atom=AT,unit='Bohr',basis=b,verbose=0); mol[basis]=(m,m.intor('int1e_r'),scf.hf.get_hcore(m),{})
    m,r,h,st=mol[basis]; F=np.asarray(F,float); mf=scf.RHF(m); mf.conv_tol=1e-12; mf.conv_tol_grad=1e-8
    mf.get_hcore=lambda *a:h+np.einsum('x,xij->ij',F,r)          # an electron's energy in the field F is +F.r (charge -1)
    e=mf.kernel(dm0=st.get('dm')); st.setdefault('dm',mf.make_rdm1()); nuc=-sum(q*np.dot(F,np.array(p)) for q,(a,p) in zip((8,1,1),AT)); return e+nuc
f=0.0; D=[]
g=(-0.036,-0.024,-0.012,0.0,0.012,0.024,0.036)
pts=[(0,0,z) for z in g]+[(x,0,z) for x in (0.018,0.036) for z in (-0.03,-0.015,0,0.015,0.03)]+[(0,y,z) for y in (0.018,0.036) for z in (-0.03,-0.015,0,0.015,0.03)]+[(x,y,z) for x in (0.025,) for y in (0.025,) for z in (-0.02,0,0.02)]
mon=[(a,b,k) for n in range(1,7) for a in range(0,n+1,2) for b in range(0,n+1-a,2) for k in [n-a-b]]          # x and y in even powers alone
from math import factorial as fa
for basis in ('crowd','aug-cc-pvdz','aug-cc-pvtz','d-aug-cc-pvtz'):
    t0=time.time()
    try: E0=en(basis,(0,0,0))
    except Exception as ex: print(basis,str(ex)[:100]); continue
    P=np.array(pts); y=np.array([en(basis,p)-E0 for p in pts]); use=[m for m in mon if sum(m)<=5]; X=np.array([[np.prod([p[k]**m[k] for k in range(3)]) for m in use] for p in P]); sc=np.abs(X).max(0)+1e-300; w,*_=np.linalg.lstsq(X/sc,y,rcond=1e-11); w=w/sc; r=y-X@w
    t={m:-v*fa(m[0])*fa(m[1])*fa(m[2]) for m,v in zip(use,w)}          # E = -sum over monomials of T/(a! b! k!) F^m
    print(basis,'dipole %.4f'%t[0,0,1],'answer x y z %.3f %.3f %.3f'%(t[2,0,0],t[0,2,0],t[0,0,2]),'cubic xxz %.2f yyz %.2f zzz %.2f'%(t[2,0,1],t[0,2,1],t[0,0,3]),'quartic xxxx %.0f yyyy %.0f zzzz %.0f xxyy %.0f xxzz %.0f yyzz %.0f'%(t[4,0,0],t[0,4,0],t[0,0,4],t[2,2,0],t[2,0,2],t[0,2,2]),'left %.1e hartree'%np.abs(r).max(),round(time.time()-t0,1),'s',flush=True)
    D.append(dict(basis=basis,T={'%d%d%d'%m:v for m,v in t.items()}))
json.dump(D,open('lone.json','w'))
