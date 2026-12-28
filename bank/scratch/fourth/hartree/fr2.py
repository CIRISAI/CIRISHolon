from fit import *; from push1 import *
d=data(300,60,seed=1); g=lambda w:(lambda P:forms.rounds(P,w)); r=resid(d,g(forms.FOUR),g(forms.CROWD)); print('two rounds as they stand',round((r**2).mean(),2),flush=True)
lo=[-0.3,0.1,0.05,0.05,0.05,-0.3,-0.3,0.4,-5,-5,-5]; hi=[1.2,0.9,5,5,7,0.3,0.3,5,5,5,5]
p0=[0.4988,0.4988,2.0,2.0,3.0,0,0,1.6,0,0,0]
a,c=fit(one_pushed,p0,[0,1,2,3,4],d,lo=lo,hi=hi)
b=a.copy(); b[5]=b[6]=0.003; b[8]=b[9]=0.01; b,c2=fit(one_pushed,b,[0,1,2,3,4,5,6,7,8,9,10],d,lo=lo,hi=hi); np.save('fr2.npy',np.array([a,b]))
for nm,p in (('one dipole, no push',a),('one dipole with push',b)): print(nm,np.round(p,4).tolist()); judge(lambda P:one_pushed(P,forms.FOUR,p),lambda P:one_pushed(P,forms.CROWD,p)); sys.stdout.flush()
