import sys; sys.argv=['x']; exec(open('air2.py').read())
A=1/0.529177210903
at=[(0,'Ar',(0,0,0)),(1,'Ar',(0,0,3.8*A))]; t=time.time(); print(solve(dict(i=0,kind='Ar Ar',at=at,spin=[0,0])),round(time.time()-t,1),flush=True)
