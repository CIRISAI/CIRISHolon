# does every element and spin run: argon's helper functions, oxygen's open shell
import sys; sys.argv=['x']; exec(open('airpair.py').read())
A=1/0.529177210903
O2=lambda m,z:[(m,'O',(0,0.604*A,z)),(m,'O',(0,-0.604*A,z))]
for nm,at,s in (('Ar Ar',[(0,'Ar',(0,0,0)),(1,'Ar',(0,0,3.8*A))],(0,0)),('O2 Ar',O2(0,0)+[(1,'Ar',(0,0,3.6*A))],(2,0))):
    t=time.time(); 
    for b,h in (('aug-cc-pvtz',second),('aug-cc-pvdz',whole)):
        d=meet(at,s,b,h); print(nm,b,h.__name__,'functions',mol(at,(0,1),sum(s),b).nao,d.round(5),round(time.time()-t,1),'s',flush=True)
