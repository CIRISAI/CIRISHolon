# the classes of fours under the form; the fours and the fives-and-more of the found part in crowds of 17; second order beside the form at the law's strengths
import sys,itertools,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import Data,es,PH; from near20 import *; import strength2 as ST; from build4 import own,BIG
t0=time.time(); d=Data('os'); nm,c=load('os'); I=[d.nm.index(n) for n in nm]; c4,o=d.left(I,(4,)); C=np.load(D+'classes.npz')['C']; q=np.load(D+'snap_fours.npz'); e2=np.load(D+'feats_fours.npz'); r=es(q['four'])-es(e2['X'][:,:,list(e2['names']).index('rounds')]); at=es(q['four'])-es(e2['X'][:,:,list(e2['names']).index('atoms')]); y=es(q['four']); x=o[4]; dr=q['kind']=='drawn'; ch=q['chance']
print('class: sets, solved; left by the two rounds, by three atoms, by the form formed on the other fours (mean E|slope ; rms E|slope)')
for k in ('chain one sense','chain turned at an end','chain turned twice','2 bonds, two pairs','star, centre gives 1 takes 2','star, centre gives 2 takes 1','2 bonds, a chain of three','ring of four','ring of three with a tail','1 bond','0 bonds'):
    s=C==k; print('%-30s %4d solved %+.3f|%+.2f ; rounds %+.3f|%+.2f ; %.3f|%.2f ; atoms %+.3f|%+.2f ; %.3f|%.2f ; form %+.4f|%+.3f ; %.3f|%.2f'%(k,s.sum(),*y[s].mean(0),*r[s].mean(0),*np.sqrt((r[s]**2).mean(0)),*at[s].mean(0),*np.sqrt((at[s]**2).mean(0)),*x[s].mean(0),*np.sqrt((x[s]**2).mean(0))))
for ph in ('ice240','liq300'):
    s=dr&(q['name']==ph); w=1/(4*ch[s]); n=s.sum()**.5; print('a molecule\'s sum over all fours by the drawn ones',ph,*('; %s %+.3f ± %.3f | %+.2f ± %.2f'%(t,(v[s][:,0]*w).mean(),(v[s][:,0]*w).std()/n,(v[s][:,1]*w).mean(),(v[s][:,1]*w).std()/n) for t,v in (('two rounds leave',r),('three atoms',at),('the form (held out)',x))))
# second order
s=np.isfinite(q['second']).all(1); P=q['P'][s]; tot=es(q['four'][s]+q['second'][s]); hf=es(q['four'][s]); F={}
for t,w in (('FOUR',forms.FOUR),('LAW',forms.LAW)): X=es(np.stack([fourthS(P[:,a],flatS(w,P[:,a]),lambda p,u:parts(p,u,nm)) for a in (0,1)],1)); F[t]=(X[:,:,0],X[:,:,1]+X[:,:,2:]@c)
fac=lambda a,b:(a*b).sum(0)/(a*a).sum(0); rm=lambda v:'%.4f|%.3f'%tuple(np.sqrt((v**2).mean(0)))
print('840 fours with second order: its size over the mean field\'s',fac(hf,tot).round(3),'; mean field and second order together: size',rm(tot),'; left by the form at the law\'s strengths',rm(tot-F['LAW'][1]),'factor',fac(F['LAW'][1],tot).round(3),'; by the two rounds at the law\'s',rm(tot-F['LAW'][0]),'factor',fac(F['LAW'][0],tot).round(3),'; the mean field by the form at FOUR',rm(hf-F['FOUR'][1]),fac(F['FOUR'][1],hf).round(3),flush=True)
# fours and more in crowds of 17
z=np.load(D+'snap_crowds.npz'); cS=np.load(D+'strength2_c.npy'); f=lambda p,u:(lambda X:np.stack([X[:,0],X[:,1],X[:,2:]@c],1))(parts(p,u,nm)); comb=itertools.combinations; m=17; n=16; Q=np.array([(0,)+t for t in comb(range(1,m),3)]); T=np.array(list(comb(range(m),3))); R=np.array(list(comb(range(m),2))); z3=(T==0).any(1); z2=(R==0).any(1)
for ph in PH:
    k=np.flatnonzero(z['name17']==ph)[:12]; A=[];B=[]
    for a in (0,1):
        P=z['P17'][k,a]; S=own(P,cS,BIG); e=lambda J:evS(f,P[:,J].reshape(-1,J.shape[1],3,3),S[:,J].reshape(-1,J.shape[1],4),3000).reshape(len(k),len(J),-1); e4=e(Q).sum(1); e3=e(T); e2_=e(R); B.append(e4-(e3[:,z3].sum(1)*(n-2)+e3[:,~z3].sum(1))+(e2_[:,z2].sum(1)*((n-1)*(n-2)/2)+e2_[:,~z2].sum(1)*(n-2))); A.append(pastS(P,S,f))
    A=es(np.stack(A,1)); B=es(np.stack(B,1)); print(ph,len(k),'crowds of 17: fours | fives and more (E, slope): two rounds %+.3f|%+.2f , %+.3f|%+.2f ; to the end %+.3f|%+.2f , %+.3f|%+.2f ; the products %+.3f|%+.2f , %+.3f|%+.2f'%tuple(np.ravel([[B[:,:,j].mean(0),(A-B)[:,:,j].mean(0)] for j in range(3)])),round(time.time()-t0),'s',flush=True)
