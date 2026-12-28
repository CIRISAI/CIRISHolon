import fit as FT; import knobs as KN; from knobs import *
D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.194,tH=3.569,AO=2.391,AH=.404,rho=.805,cO=.863,A2=-.591)
f=lambda p:KN.full(D); print('each water at its own strength:\n  ',FT.short(f,[]))
m=WT['al'].mean(1); j4=int(np.argmin(abs(m-m[TY[4]].mean()))); j17=int(np.argmin(abs(m-forms.CROWD['al'][0]*0-np.mean(forms.CROWD['al'])))); old={n:TY[n].copy() for n in TY}
print('mean bending of a four\'s waters %.3f, of a five\'s %.3f, a nine\'s %.3f, a 17\'s %.3f'%tuple(m[TY[n]].mean() for n in (4,5,9,17)))
for n in (4,5,9,17): TY[n][:]=j4
print('every water of every group at the fours\' mean strength:\n  ',FT.short(f,[]))
for n in (5,9,17): TY[n][:]=j17
print('crowds at the 17s\' middle strength:\n  ',FT.short(f,[]))
