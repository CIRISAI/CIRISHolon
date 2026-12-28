from fit import *
A=forms.PAR; p0=[A[0],A[1],A[2],A[3],A[4]*A[2],A[4]*A[3],A[5],0.0,1.6,1.0,0.0,1.6]; d=data(200,45)
g=lambda w:(lambda P:forms.atoms(P,w)); r=resid(d,g(forms.FOUR),g(forms.CROWD)); print('three atoms as they stand',(r**2).mean()); f=lambda w:(lambda P:pushed(P,w,p0)); r=resid(d,f(forms.FOUR),f(forms.CROWD)); print('the same by the new code',(r**2).mean(),flush=True)
lo=[0.2,0.0,0.05,0.05,0.05,0.05,-0.6,-0.2,0.5,0.0,-0.2,0.5]; hi=[7,3.0,4,4,6,6,0.5,0.4,4,20,0.2,4]
a,c=fit(pushed,p0,[0,1,2,3,4,5,6],d,lo=lo,hi=hi)                       # no push: the best that three softened dipoles can do on the same data
b=a.copy(); b[7]=0.01; b[9]=2.0; b,c2=fit(pushed,b,[0,1,2,3,4,5,6,7,8,9],d,lo=lo,hi=hi); np.save('fr1.npy',np.array([a,b]))
