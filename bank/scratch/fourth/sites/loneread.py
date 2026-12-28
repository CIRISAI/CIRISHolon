import numpy as np,fld; from scipy.optimize import least_squares; from fld import *
z=np.load('lone.npz'); pts=np.load('pts.npy'); isO=np.arange(len(pts))%3==0; at=np.array([SO,SH,SJ]); dmin=np.linalg.norm(pts[:,None]-at[None],axis=2)
def Efield(sp,q): v=pts[:,None]-sp[None]; r=np.linalg.norm(v,axis=2); return np.einsum('pkx,pk,k->px',v,1/r**3,q)
def quad4(mu,Mx,Mz):   # charges on O, H, H and one place on the axis that carry the dipole and both second moments
    qh=Mx/(2*(arm*s_)**2); a=mu-2*qh*arm*c_; b=Mz-2*qh*(arm*c_)**2; zm=b/a; qm=a/zm; return np.array([SO,[0,0,zm],SH,SJ]),np.array([-qm-2*qh,qm,qh,qh])
for b in ('solves own','aug-cc-pvtz'):
    E=z[b+' E']; mu,M=z[b+' mu'],z[b+' M']; q=mu[2]/(2*(arm*c_-seat0)); sp3=np.array([[0,0,seat0],SH,SJ]); E3=Efield(sp3,np.array([-2*q,q,q])); sp4,q4=quad4(mu[2],M[0,0]-M[1,1],M[2,2]-M[1,1]); E4=Efield(sp4,q4)
    if b=='solves own': print('four charges',sp4[:,2].round(4),q4.round(4))
    for nm,e in (('three charges',E3),('with its second moments',E4)):
        for tag,s in (('at a neighbour O',isO),('at a neighbour H',~isO),('at places nearer than 4 bohr of an atom',dmin.min(1)<4.0),('farther',dmin.min(1)>=4)):
            print(b,nm,tag,s.sum(),'field %.4f, miss %.4f, along it %.3f'%(np.sqrt((E[s]**2).sum(1).mean()),np.sqrt(((E-e)[s]**2).sum(1).mean()),(E[s]*e[s]).sum()/(e[s]**2).sum()))
# what the point charges miss close by: ratio of true field to charges' field along r for a straight bond
# the straight answer between places: which distributed bending carries it
def model(kind,p,al):
    # returns the matrix V (K,npts): coupling of each coordinate to a unit test charge at a place, and alpha (K,K)
    aL,aT=p[0],p[1]; aH=lambda u:aT*np.eye(3)+(aL-aT)*np.outer(u,u); sr=[SO,SH,SJ]; K=9; A=np.zeros((11,11)); tot=np.diag(al).astype(float)
    c1,c2=(p[2],p[3]) if len(p)>3 else (0,0)    # charge that flows O->H per unit potential difference: own and other arm
    F=np.array([[c1,c2],[c2,c1]]); B=np.stack([SH,SJ]); tot=tot-B.T@F@B
    A[:3,:3]=tot-aH(UH)-aH(UJ); A[3:6,3:6]=aH(UH); A[6:9,6:9]=aH(UJ); A[9:,9:]=F
    v=pts[None]-np.array(sr)[:,None]; r=np.linalg.norm(v,axis=2); V=np.zeros((11,len(pts))); V[:9]=(v/r[...,None]**3).transpose(0,2,1).reshape(9,-1); V[9]=1/r[1]-1/r[0]; V[10]=1/r[2]-1/r[0]; return V,A
def seat(p,al): v=pts-np.array([0,0,p[0]]); r=np.linalg.norm(v,axis=1); V=(v/r[:,None]**3).T; return V,np.diag(al)
for b in ('solves own','aug-cc-pvtz'):
    chi,al=z[b+' chi'],z[b+' al']; own=np.arange(len(pts))//3; off=(own[:,None]!=own[None]); far=dmin.min(1); w=off*1.0; ww=lambda c:(c*w)[off]
    print(b,'between places on different neighbours: size %.2e'%np.sqrt((ww(chi)**2).mean()))
    for nm,f,p0 in (('one seat',seat,[0.5]),('three atoms',lambda p,a:model(0,p,a),[2.,1.]),('three atoms and flow',lambda p,a:model(0,p,a),[2.,1.,.3,-.1])):
        g=lambda p:ww(chi-(lambda V,A:V.T@A@V)(*f(p,al)))/1e-4; r=least_squares(g,p0); V,A=f(r.x,al); m=V.T@A@V; print('  ',nm,'numbers',r.x.round(3),'left %.2e'%np.sqrt((ww(chi-m)**2).mean()),'along it %.3f'%((ww(chi)*ww(m)).sum()/(ww(m)**2).sum()),'least eigenvalue %.2f'%np.linalg.eigvalsh(A).min())
    V,A=model(0,[4.07306,1.44805],al); m=V.T@A@V; print('   three atoms at 4.07 1.45: left %.2e'%np.sqrt((ww(chi-m)**2).mean()),'along it %.3f'%((ww(chi)*ww(m)).sum()/(ww(m)**2).sum()))
