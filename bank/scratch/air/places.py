# places of pairs of air's molecules (and of a water beside each), drawn evenly over their turns and over the gap between them
# usage: places.py LENGTHS.json OUTDIR
# The gap: the nearest two atoms, one of each molecule, stand g times the sum of their radii apart (N 1.55, O 1.50, H 1.10, Ar 1.88 angstrom), g from 0.86 to 2.6, most of them near 1.
import json,sys,itertools,numpy as np
from scipy.stats import qmc
A=1/0.529177210903; R={'N':1.55*A,'O':1.50*A,'H':1.10*A,'Ar':1.88*A}; LEN=json.load(open(sys.argv[1])); OUT=sys.argv[2]
def linear(e,b): return [(e,(0,0,-b/2)),(e,(0,0,b/2))]
arm,ang=LEN['water']; hx=arm*np.sin(np.radians(ang)/2); hz=arm*np.cos(np.radians(ang)/2)
MOL={'N2':(linear('N',LEN['N2']),0),'O2':(linear('O',LEN['O2']),2),'Ar':([('Ar',(0,0,0))],0),'H2O':([('O',(0,0,0)),('H',(hx,0,hz)),('H',(-hx,0,hz))],0)}
def turn(u):      # a random turn from three even numbers
    a,b,c=u; q=np.array([np.sqrt(1-a)*np.sin(2*np.pi*b),np.sqrt(1-a)*np.cos(2*np.pi*b),np.sqrt(a)*np.sin(2*np.pi*c),np.sqrt(a)*np.cos(2*np.pi*c)]); w,x,y,z=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def gap(t): return 0.86+0.34*t/0.5 if t<0.5 else 1.20+0.45*(t-0.5)/0.3 if t<0.8 else 1.65+0.95*(t-0.8)/0.2
KINDS=[('N2','N2',320,101),('N2','O2',240,102),('O2','O2',120,103),('N2','Ar',90,104),('O2','Ar',70,105),('Ar','Ar',24,106),('H2O','N2',300,107),('H2O','O2',200,108),('H2O','Ar',90,109)]
first=0
for a,b,n,seed in KINDS:
    S=qmc.Sobol(7,seed=seed).random(512)[:n]; out=[]
    for k,u in enumerate(S):
        Ma,sa=MOL[a]; Mb,sb=MOL[b]; g=gap(u[6]) if a!=b or a!='Ar' else gap((k+0.5)/n); X=[(e,turn(u[:3])@np.array(x,float)) for e,x in Ma]; Y=[(e,turn(u[3:6])@np.array(x,float)) for e,x in Mb]
        f=lambda r:min(np.linalg.norm(np.array([0,0,r])+y-x)/(R[e]+R[f_]) for e,x in X for f_,y in Y)
        lo,hi=0.5*A,14*A      # the outermost place where the gap is g
        r=hi
        while f(r)>g: r-=0.02
        l,h=r,r+0.02
        for _ in range(40): m=(l+h)/2; l,h=(l,m) if f(m)>g else (m,h)
        at=[[0,e,np.round(x,7).tolist()] for e,x in X]+[[1,e,np.round(y+[0,0,h],7).tolist()] for e,y in Y]
        out.append(dict(i=first+k,kind=a+' '+b,gap=round(float(g),4),r=round(float(h),6),spin=[sa,sb],deep=bool(k%(4 if (sa==0 and sb==0) else 6)==0),at=at))
    first+=n; json.dump(out,open(f'{OUT}/pairs_{a}_{b}.json','w'),separators=(',',':')); d=[o['r']/A for o in out]; print(a,b,n,'places, centres %.2f to %.2f angstrom apart, deep %d'%(min(d),max(d),sum(o['deep'] for o in out)))
