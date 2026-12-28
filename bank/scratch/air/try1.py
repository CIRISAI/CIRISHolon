import sys; sys.argv=['x']; exec(open('airpair.py').read())
import time
A=1/0.529177210903
N2=[(0,'N',(0,0,-0.55*A)),(0,'N',(0,0,0.55*A))]
t=time.time()
at=[(0,'N',(0,0,0.55*A)),(0,'N',(0,0,-0.55*A)),(1,'N',(3.7*A,0.4*A,0.38*A)),(1,'N',(3.7*A,-0.4*A,-0.38*A))]
m=mol(at,(0,1),0,'aug-cc-pvdz'); print('functions',m.nao,'core',core(m)); d=meet(at,(0,0),'aug-cc-pvdz',whole); print('CCSD(T) aVDZ',d,round(time.time()-t,1),flush=True); t=time.time()
T=meet(at,(0,0),'aug-cc-pvtz',second); print('second aVTZ',T,round(time.time()-t,1),flush=True); t=time.time()
Q=meet(at,(0,0),'aug-cc-pvqz',second); print('second aVQZ',Q,round(time.time()-t,1),flush=True)
