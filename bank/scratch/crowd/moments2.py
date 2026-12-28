# one water's dipole and bending at rest and at moved arms (CCSD(T), aug-cc-pVDZ, the kernel's own solves); quadratics in an arm and the angle
import json,struct,glob
import numpy as np
T='/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/s4d_runs/'; hx=lambda s: struct.unpack('<d',struct.pack('<Q',int(s,16)))[0]
F={}; L0={}
for f in glob.glob(T+'*.jsonl'):
    for l in open(f):
        r=json.loads(l)
        if r.get('why')!=0: continue
        if r['part']=='field': F[str(r['place'])]=[hx(x) for x in r['level'][0]]
        if r['part']=='lone' and r.get('at')=='water': L0[tuple(round(x,5) for x in r['by'])]=[hx(x) for x in r['level'][0]]
h=0.2265398977419864; ht=0.2664712974193606; FI=2.0**-8
at=[(0,0,0),(-0.22654,0,0),(0.22654,0,0),(0,-0.22654,0),(0,0.22654,0),(0,0,-0.26647),(0,0,0.26647)]
lv=3
def e0(n):
    b=at[n]
    if b[1]!=0: b=(b[1],0,0)
    return L0[b][lv]
mu=np.zeros((7,3)); al=np.zeros((7,3))
for n in range(7):
    for x in range(3):
        p,m=F[f'{x}.1.{n}'][lv],F[f'{x}.-1.{n}'][lv]; mu[n,x]=(m-p)/(2*FI); al[n,x]=-(p+m-2*e0(n))/FI**2
print('place, dipole x y z, bending xx yy zz (bohr, e)')
for n in range(7): print(n,at[n],mu[n].round(5),al[n].round(4))
print('slopes with an arm: dipole',((mu[2]-mu[1])/(2*h)).round(4),'bending',((al[2]-al[1])/(2*h)).round(3))
print('curves with an arm: dipole',((mu[2]+mu[1]-2*mu[0])/h**2).round(4),'bending',((al[2]+al[1]-2*al[0])/h**2).round(3))
print('slopes with the angle: dipole',((mu[6]-mu[5])/(2*ht)).round(4),'bending',((al[6]-al[5])/(2*ht)).round(3))
s,c=0.78766998466527,0.6160973910490234
da=(al[2]-al[1])/(2*h); A=np.array([[s*s,c*c],[0,1],[c*c,s*s]]); sol,res,_,_=np.linalg.lstsq(A,da,rcond=None); print('an arm: bending along the bond and across it',sol.round(3),'left',(A@sol-da).round(3))
np.savez('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/moments.npz',mu=mu,al=al)
