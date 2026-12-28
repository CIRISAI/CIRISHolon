# THE FORM WRITTEN OUT WITH LOOPS, every number in it, nothing imported but numpy: energy(P, S) in kJ/mol of one group of waters.
# P (m,3,3) bohr, atoms O H H; S (m,4): each water's dipole (e bohr) and bending along H-H, across, along the axis (bohr^3).
# What pairs and threes hold of it is to be taken off (as the scorer does); only sets of four and more were formed.
import numpy as np
KJ=2625.499639479163; SEAT=0.4988419285376877; ARM,SN,CS=1.826444257670242,0.78766998466527,0.6160973910490234; RS=3.8
C=dict(c1m=-0.6850550,c1Tc1=-0.4383200,c2m=-0.5408595,hom=-0.8499839,g_pp=0.02108592,g_mm=-0.007068635,t_mm=0.007486517,s_mm=-0.04015325,s_Dp=-0.03189073,h_rr=0.2907592,
 z_zz=0.5682501,z_xx=-0.3274727,x_xz=-0.1316281,y_yz=0.4066997,zzzz=-0.3945092,xxxx=-0.2666538,xzxz=-0.4623040,yzyz=-0.6364927,q2=7.074751,o2=3*41.11532)
def sw(r,a,b): t=min(max((r-a)/(b-a),0.),1.); return 1-t**3*(10-t*(15-6*t))
def b123(r):
    u=(r/RS)**2; return ((4.375-5.25*u+1.875*u*u)/RS**3,(10.5-7.5*u)/RS**5,15/RS**7) if r<RS else (r**-3,3*r**-5,15*r**-7)
def energy(P,S,C=C):
    m=len(P); I=np.eye(3); O=P[:,0]; X=(P[:,1]-P[:,2])/(2*ARM*SN); Z=(P[:,1]+P[:,2]-2*O)/(2*ARM*CS); Y=np.cross(Z,X); F=np.stack([X,Y,Z],1); t=O+SEAT*Z; q=S[:,0]/(2*(ARM*CS-SEAT)); al=[F[i].T@np.diag(S[i,1:])@F[i] for i in range(m)]
    e=np.zeros((m,3)); A=np.zeros((3*m,3*m)); T={}
    for i in range(m):
        for j in range(m):
            if i==j: continue
            for w,p in ((-2*q[j],t[j]),(q[j],P[j,1]),(q[j],P[j,2])): u=t[i]-p; e[i]+=w*b123(np.linalg.norm(u))[0]*u
            v=t[i]-t[j]; b=b123(np.linalg.norm(v)); T[i,j]=b[1]*np.outer(v,v)-b[0]*I; A[3*i:3*i+3,3*j:3*j+3]=al[i]@T[i,j]
    mu=np.linalg.solve(np.eye(3*m)-A,np.concatenate([al[i]@e[i] for i in range(m)])).reshape(m,3); E=-0.5*KJ*(e*mu).sum(); d=10*mu; s={}; n={}
    for i in range(m):
        for j in range(m):
            if i!=j:
                for h in (0,1): l=O[j]-P[i,1+h]; L=np.linalg.norm(l); s[i,j,h]=np.exp(-(L-3.6))*sw(L,6,8); n[i,j,h]=l/L
    pr=list(s); D=np.zeros((m,2)); Ta=np.zeros(m); c1=np.zeros((m,3)); c2=np.zeros((m,3)); ho=np.zeros((m,3))
    for i,j,h in pr: k=i,j,h; D[i,h]+=s[k]; Ta[j]+=s[k]; c1[i]+=s[k]*n[k]; c2[j]+=s[k]*n[k]
    for i in range(m):
        for j in range(m):
            if i!=j: r=O[j]-O[i]; R=np.linalg.norm(r); r=r/R; hh=np.exp(-1.4*(R-5))*sw(R,8,10); ho[i]+=hh*r; E+=C['h_rr']*0.5*hh*(d[i]@r)*(d[j]@r)
    E+=C['c1m']*(c1*d).sum()+C['c2m']*(c2*d).sum()+C['hom']*(ho*d).sum()
    for i,j in T: E+=C['c1Tc1']/10*(al[i]@c1[i])@T[i,j]@(al[j]@c1[j])
    for i,j,h in pr: k=i,j,h; E+=s[k]*(C['g_pp']*(d[i]@n[k])**2+C['s_mm']*d[i]@d[j]+C['s_Dp']*D[i,1-h]*(d[j]@n[k]))
    for i in range(m): E+=(C['g_mm']*D[i].sum()+C['t_mm']*Ta[i])*d[i]@d[i]
    for i in range(m):
        g=np.zeros((3,3)); f2=np.zeros(3); f4=np.zeros(3)
        for j in range(m):
            if i==j: continue
            for w,p in ((-2*q[j],t[j]),(q[j],P[j,1]),(q[j],P[j,2])): u=t[i]-p; b=b123(np.linalg.norm(u)); g+=w*(b[0]*I-b[1]*np.outer(u,u))
            v=t[i]-t[j]; r=np.linalg.norm(v); b=b123(r); vm=v@mu[j]; g+=-b[2]*vm*np.outer(v,v)+b[1]*(vm*I+np.outer(v,mu[j])+np.outer(mu[j],v))
            a,b_,c=v@Z[j],v@X[j],v@Y[j]; dm=1/(1+(4/r)**8); w2=b_*b_-c*c; f2-=dm/r**5*(2*(b_*X[j]-c*Y[j])-5*w2/r**2*v); f4-=dm/r**7*(w2*Z[j]+2*a*(b_*X[j]-c*Y[j])-7*a*w2/r**2*v)
        G=100*F[i]@g@F[i].T; x,y,z=F[i]@d[i]; E+=C['z_zz']*z*G[2,2]+C['z_xx']*z*G[0,0]+C['x_xz']*x*G[0,2]+C['y_yz']*y*G[1,2]+C['zzzz']*G[2,2]**2+C['xxxx']*G[0,0]**2+C['xzxz']*G[0,2]**2+C['yzyz']*G[1,2]**2+100*mu[i]@(C['q2']*f2+C['o2']*f4)
    return E
if __name__=='__main__':
    import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; z=np.load(D+'snap_crowds.npz'); q=np.load(D+'snap_fours.npz'); nm,c=load('os')
    for t,P,w in (('fours',q['P'][::640,0],forms.FOUR),('crowds of 5',z['P5'][::72,0],forms.CROWD),('crowds of 17',z['P17'][::50,1],forms.LAW)):
        S=flatS(w,P); a=form(P,S,nm,c); b=np.array([energy(p,s) for p,s in zip(P,S)]); print(t,'by loops',b.round(4),'less the arrays\' form, most',np.abs(a-b).max())
    # turned as a whole, the outer waters in another order, two hydrogens changed over, mirrored: the same number
    rng=np.random.default_rng(1); P=z['P17'][:6,0]; S=flatS(forms.CROWD,P); Q=np.linalg.qr(rng.normal(size=(3,3)))[0]; Q*=np.sign(np.linalg.det(Q)); a=form(P,S,nm,c); f=lambda p,s:parts(p,s,nm)
    print('turned',np.abs(form(P@Q.T+3.,S,nm,c)-a).max(),'order',np.abs(form(P[:,rng.permutation(17)],S,nm,c)-a).max(),'hydrogens changed over',np.abs(form(P[:,:,[0,2,1]],S,nm,c)-a).max(),'mirrored',np.abs(form(P*np.array([1,1,-1.]),S,nm,c)-a).max(),'past three: order of the outer waters',np.abs(pastS(P,S,f)-pastS(P[:,np.r_[0,1+rng.permutation(16)]],S,f)).max())
