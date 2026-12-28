# the critical point from slabs: the difference of densities by the universal law, their mean by a line, the push by ln p on 1/T; the final law's slabs and real water's own numbers at the same temperatures by the same reader
import numpy as np
from scipy.optimize import least_squares
B=0.326
def point(T,l,v,p,el,ev,ep):
    T,l,v,p,el,ev,ep=map(np.array,(T,l,v,p,el,ev,ep)); d=l-v; ed=np.hypot(el,ev); f=lambda q:(q[0]*np.clip(1-T/q[1],1e-9,1)**B-d)/ed; r=least_squares(f,[1.2,660.0],bounds=([0.1,T.max()+0.2],[5,760])); Tc=r.x[1]
    m=(l+v)/2; em=ed/2; A=np.vander(Tc-T,2); c=np.linalg.lstsq(A/em[:,None],m/em,rcond=None)[0]; e=ep/p; C=np.vander(1/T,2); k=np.linalg.lstsq(C/e[:,None],np.log(p)/e,rcond=None)[0]; return Tc,np.exp(k[0]/Tc+k[1]),c[1],2*r.cost
R={530:(0.7885,0.0225,4.457),570:(0.7185,0.0438,8.213),590:(0.6748,0.0612,10.821),610:(0.6207,0.0874,14.033),625:(0.5671,0.1183,16.908),635:(0.5167,0.1513,19.086)}
F={530:(0.791,0.017,3.08,0.004,0.002,0.47),570:(0.726,0.054,7.40,0.006,0.006,0.53),590:(0.675,0.059,10.94,0.007,0.001,0.16),610:(0.631,0.097,14.09,0.010,0.009,0.38),635:(0.562,0.150,19.75,0.006,0.014,0.90)}
rng=np.random.default_rng(3)
for Ts in ([590,610,635],[570,590,610,635],[530,570,590,610,635]):
    a=[[F[T][i] for T in Ts] for i in range(6)]
    q=point(Ts,*a); o=[]
    for _ in range(1200):
        z=[np.array(a[i])+np.array(a[i+3])*rng.normal(size=len(Ts)) for i in range(3)]; z[2]=np.abs(z[2]); o.append(point(Ts,*z,*a[3:]))
    o=np.array(o); r=point(Ts,*[[R[T][i] for T in Ts] for i in range(3)],*a[3:]); print('slabs',Ts,': %.1f +- %.1f K, %.1f +- %.1f MPa, %.3f +- %.3f g/cm3 (chi square %.1f of %d); real water by the same reader %.1f K, %.1f MPa, %.3f'%(q[0],np.percentile(o[:,0],84)/2-np.percentile(o[:,0],16)/2,q[1],np.percentile(o[:,1],84)/2-np.percentile(o[:,1],16)/2,q[2],np.percentile(o[:,2],84)/2-np.percentile(o[:,2],16)/2,q[3],len(Ts)-2,r[0],r[1],r[2]))
