# the eight copies' own shortfall by springs, in closed form: from a law's mean springs (the widths of the coins' walk) the free energy and whole energy of P copies less those of endless copies, kJ/mol a molecule: python few.py
import numpy as np
R=8.314462618e-3; hb=0.0635077993; O=15.9994; H=1.00794; M=O+2*H
# widths (rms, angstrom and rad) of the coins' walk by state: (name, T, travel, three turnings); s2 = (kT/m w2)(f coth f - 1), f = hb w/2kT
arm=0.9665; # inertia by the rigid body of the kernel: arm 1.826444 bohr, half angle sin .78766998 cos .61609739
a=1.826444257670242*0.529177210903; hh=a*0.78766998466527; zz=a*0.6160973910490234; zO=-2*H*zz/M
I=np.array([0,0,0],float); Ix=O*zO**2+2*H*(zO+zz)**2; Iy=Ix+2*H*hh**2; Iz=2*H*hh**2   # about x (H-H line), y (normal), z (bisector)
def solve(s2,m,T):  # the spring whose spread is s2
    kT=R*T; lo,hi=1e-3,60.0
    f=lambda x:(hb*hb/(4*kT*m))*((x/np.tanh(x)-1)/x**2)*1.0  # kT/(m w2) = kT hb2/(m 4 kT2 x2)
    # s2 = kT/(m w^2) (x coth x -1), w = 2 kT x/hb
    g=lambda x:kT*hb*hb/(m*4*kT*kT*x*x)*(x/np.tanh(x)-1)
    return g
def few(x,P):   # one spring of f = x: free energy (over kT) of P copies less endless, and kT-derivative for the whole energy
    F=lambda x,P: sum(np.log(np.sqrt((2*P*np.sin(np.pi*k/P))**2+(2*x)**2)) for k in range(P))-np.log(1.0) if P else 0
    # Z_P = prod_k 1/sqrt(l_k + (2x)^2) up to a factor that does not know x: normalise at x->0 by the k=0 mode
    lP=0.5*sum(np.log(1+(2*x)**2/((2*P*np.sin(np.pi*k/P))**2)) for k in range(1,P)) + np.log(2*x)
    lI=np.log(2*np.sinh(x))
    return lP-lI
def of(w,T,P):
    kT=R*T; x=hb*w/(2*kT); dF=kT*few(x,P)
    e=1e-4; bF=lambda T:few(hb*w/(2*R*T),P); dE=-R*T*T*(bF(T*(1+e))-bF(T*(1-e)))/(2*T*e)   # E = d(bF)/d(beta) = -kT^2 d(bF)/dT ; bF=few
    return dF,dE
W={'liquid 300 K':(300,[0.0272,0.1373,0.0831,0.1014])}
import re,glob,sys
def widths(files,frm):
    v=[]
    for f in files:
        for l in open(f):
            q=re.search(r'^\s*([\d.]+) ps .*widths ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)',l)
            if q and float(q[1])>frm: v.append([float(q[k]) for k in range(2,6)])
    return np.mean(v,0)
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'
sets=[('liquid 280 K',280,glob.glob(S+'ten/s280_*.txt')),('liquid 300 K',300,glob.glob(S+'ten/s300_*.txt')),('liquid 360 K',360,glob.glob(S+'ten/s360_*.txt')),('ice 240 K',240,glob.glob(S+'ten/i240w22*_*.txt'))]
for name,T,fs in sets:
    if not fs: print(name,'no logs'); continue
    s=widths(fs,20); kT=R*T; m=np.array([M,Ix,Iy,Iz]); mult=[3,1,1,1]; tot=np.zeros(2); t32=np.zeros(2); w=[]
    for sg,mm,k in zip(s,m,mult):
        lo,hi=1.0,300.0
        for _ in range(80):
            mid=(lo+hi)/2; x=hb*mid/(2*kT); v=100*kT/(mm*mid*mid)*(x/np.tanh(x)-1)
            # s2 falls slowly with w: from hb2/(12 kT m) at w=0 downward
            if v>sg*sg: lo=mid
            else: hi=mid
        w.append((lo+hi)/2); tot+=k*np.array(of(w[-1],T,8)); t32=np.add(t32,k*np.array(of(w[-1],T,32)))
    print(name,'widths',np.round(s,4),'springs',np.round(w,1),'rad/ps: eight copies less endless: free energy %+.4f, whole energy %+.4f kJ/mol a molecule'%tuple(tot),' ratio %.2f'%(tot[1]/tot[0]),'; 32 copies %+.4f, %+.4f'%tuple(t32))
