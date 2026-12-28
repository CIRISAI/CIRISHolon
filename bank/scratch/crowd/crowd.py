# The pull of a crowd on one water's arms and angle past its pairs and triples, by the field's answer alone (charges and bent seats of law 7's head, all orders), on trial.
# usage: crowd.py ice240|liq300 RC(bohr) [every nth molecule] [--ln]   ->  crowd_<name>_<RC>.npz with the slopes and curves of the pairs, the triples and the whole, a molecule
import json,sys,glob,time
import numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; A='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/arms/runs/'
KJ=2625.499639479163; B0=0.529177210903; q0,d=0.579895239448743,0.4988419285376877; AL=np.array([10.32908460526162,8.724835460629343,9.992929227408208]); arm,s,c=1.826444257670242,0.78766998466527,0.6160973910490234; RS=3.8
Z=np.load(D+'moments.npz'); mu,al=Z['mu'],Z['al']; h,ht=0.2265398977419864,0.2664712974193606
al=al/al[0]*AL; mu=mu*(2*q0*(arm*c-d)/mu[0,2])          # the held water's own size, the moved places' shares of it
by=[(0,0,0),(-h,0,0),(h,0,0),(0,-h,0),(0,h,0),(0,0,-ht),(0,0,ht)]
def bond(da): M=np.array([[s*s,c*c],[0,1],[c*c,s*s]]); return np.linalg.lstsq(M,da,rcond=None)[0]
# a place n of the answering water: charges (seat, H1, H2), their places in the water's own axes x,y,z from the oxygen, and the bending in those axes
CH,PL,BE=[],[],[]
half=np.arctan2(s,c)
for n,(a,b,t) in enumerate(by):
    r1,r2,g=arm+a,arm+b,half+0.5*t; p1=np.array([r1*np.sin(g),0,r1*np.cos(g)]); p2=np.array([-r2*np.sin(g),0,r2*np.cos(g)]); M=np.array([[p1[0],p2[0]],[p1[2]-d,p2[2]-d]]); q1,q2=np.linalg.solve(M,[mu[n,0],mu[n,2]])
    x=al[n]-al[0]; two=bond(x); xz=(two[0]-two[1])*s*c*(1 if n in(1,2) else -1 if n in(3,4) else 0); T=np.diag(al[n]); T[0,2]=T[2,0]=xz; CH.append([-(q1+q2),q1,q2]); PL.append([[0,0,d],p1,p2]); BE.append(T)
CH,PL,BE=map(np.array,(CH,PL,BE))
def bs(r2):
    r=np.sqrt(r2); u=r2/RS**2; near=r<RS; b1=np.where(near,(4.375-u*(5.25-1.875*u))/RS**3,1/(r2*r)); b2=np.where(near,(10.5-7.5*u)/RS**5,3/(r2*r2*r)); return b1,b2
def field(at,src,q):      # field at places at (...,3) of charges q at src
    v=at-src; b1,_=bs((v**2).sum(-1)); return (q*b1)[...,None]*v
def tens(a,b):            # field at a of a dipole at b, as a matrix
    v=a-b; b1,b2=bs((v**2).sum(-1)); return b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3)
def axes(w): 
    x=(w[...,1,:]-w[...,2,:])/(2*arm*s); z=(w[...,1,:]+w[...,2,:]-2*w[...,0,:])/(2*arm*c); y=np.cross(z,x); return np.stack([x,y,z],-1)   # columns are the axes
def pulls(E): return np.stack([(E[...,2]-E[...,1])/(2*h),(E[...,4]-E[...,3])/(2*h),(E[...,6]-E[...,5])/(2*ht),(E[...,2]+E[...,1]-2*E[...,0])/h**2,(E[...,4]+E[...,3]-2*E[...,0])/h**2,(E[...,6]+E[...,5]-2*E[...,0])/ht**2],-1)*KJ
def one(X,W,trip=True):
    n=len(W); RX=axes(X); RW=axes(W); O=X[0]; sx=O+RX[:,2]*d; sites=O+np.einsum('ij,nkj->nki',RX,PL); aX=np.einsum('ij,njk,lk->nil',RX,BE,RX); aXi=np.linalg.inv(aX)      # 7 places
    seat=W[:,0]+RW[:,:,2]*d; src=np.stack([seat,W[:,1],W[:,2]],1); qs=np.array([-2*q0,q0,q0]); aB=np.einsum('nij,j,nkj->nik',RW,AL,RW); aBi=np.linalg.inv(aB)
    Fxb=field(sx,src,qs).sum(1)                                                                   # n,3 : at X's seat of water b
    Fbx=field(seat[None,:,None,:],sites[:,None,:,:],CH[:,None,:]).sum(2)                          # 7,n,3 : at b's seat of X at place p
    Txb=tens(sx,seat)                                                                             # n,3,3
    Fbb=field(seat[:,None,None,:],src[None],qs).sum(2) if n>1 else np.zeros((1,1,3)); i=np.arange(n); Fbb[i,i]=0   # b's seat, of water b'
    v=seat[:,None]-seat[None]; r2=(v**2).sum(-1); r2[i,i]=1; b1,b2=bs(r2); Tbb=b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3); Tbb[i,i]=0
    def energy(M,F): m=np.linalg.solve(M,F[...,None])[...,0]; return -0.5*(F*m).sum(-1)
    # pairs
    M=np.zeros((n,7,6,6)); M[:,:,:3,:3]=aXi; M[:,:,3:,3:]=aBi[:,None]; M[:,:,:3,3:]=-Txb[:,None]; M[:,:,3:,:3]=-np.swapaxes(Txb,-1,-2)[:,None]; F=np.zeros((n,7,6)); F[:,:,:3]=Fxb[:,None]; F[:,:,3:]=np.swapaxes(Fbx,0,1); g2=pulls(energy(M,F))   # n,6
    g3=np.zeros(6)
    if trip:
        I,J=np.triu_indices(n,1); 
        for k in range(0,len(I),4000):
            a,b=I[k:k+4000],J[k:k+4000]; m=len(a); M=np.zeros((m,7,9,9)); M[:,:,:3,:3]=aXi; M[:,:,3:6,3:6]=aBi[a][:,None]; M[:,:,6:,6:]=aBi[b][:,None]
            for u,w,t in ((0,3,Txb[a]),(0,6,Txb[b]),(3,6,Tbb[a,b])): M[:,:,u:u+3,w:w+3]=-t[:,None]; M[:,:,w:w+3,u:u+3]=-np.swapaxes(t,-1,-2)[:,None]
            F=np.zeros((m,7,9)); F[:,:,:3]=(Fxb[a]+Fxb[b])[:,None]; F[:,:,3:6]=np.swapaxes(Fbx[:,a],0,1)+Fbb[a,b][:,None]; F[:,:,6:]=np.swapaxes(Fbx[:,b],0,1)+Fbb[b,a][:,None]
            g3+=(pulls(energy(M,F))-g2[a]-g2[b]).sum(0)
    N=3*(n+1); M=np.zeros((7,N,N)); F=np.zeros((7,N)); big=-np.swapaxes(Tbb,1,2).reshape(3*n,3*n); 
    for j in range(n): big[3*j:3*j+3,3*j:3*j+3]=aBi[j]
    M[:,3:,3:]=big; M[:,:3,:3]=aXi; tx=np.swapaxes(Txb,0,1).reshape(3,3*n); M[:,:3,3:]=-tx; M[:,3:,:3]=-tx.T; F[:,:3]=Fxb.sum(0); F[:,3:]=(Fbx+Fbb.sum(1)[None]).reshape(7,3*n)
    gw=pulls(energy(M,F)); mX=np.linalg.solve(M[0],F[0])[:3]
    return g2.sum(0),g3,gw,np.linalg.norm(mX+RX@mu[0])*2.541746
def frames(name): return json.load(open(A+name+'.json'))
def crowd(r,side,w,RC):
    O=r[:,0]; v=O-O[w]; sh=np.zeros_like(v)
    if side: sh[:,:2]=-side*np.round(v[:,:2]/side)
    R=np.linalg.norm(v+sh,axis=1); k=np.where((R<RC)&(np.arange(len(r))!=w))[0]; k=k[np.argsort(R[k])]; return r[w]-O[w],r[k]+sh[k][:,None]-O[w]
def spread(r,ln):
    e=np.exp(ln); mo,mh=15.9949146196,1.00782503223; cm=(mo*r[:,0]+mh*(r[:,1]+r[:,2]))/(mo+2*mh); return r+(e-1)*cm[:,None]
if __name__=='__main__':
    name,RC=sys.argv[1],float(sys.argv[2]); each=int(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3].isdigit() else 1; lns=(0.0,-0.015,0.015) if '--ln' in sys.argv else (0.0,)
    f=frames(name); L=[json.loads(l) for g in sorted(glob.glob(A+name+'_*of*.jsonl')) for l in open(g)]; at=[l for l in L if l['ln']==0][::each]; out=[]; t0=time.time()
    for l in at:
        r0=np.array(f['frames'][l['frame']]['r']).reshape(-1,3,3)/B0
        for ln in lns:
            r=spread(r0,ln) if ln else r0; X,W=crowd(r,f['side']*np.exp(ln)/B0,l['w'],RC); g2,g3,gw,dip=one(X,W); out.append([l['frame'],l['w'],ln,len(W),*g2,*g3,*gw,dip])
    o=np.array(out); np.savez(D+f'crowd_{name}_{RC:g}.npz',o=o); z=o[o[:,2]==0]; print(name,RC,len(z),'molecules,',round(time.time()-t0),'s;',z[:,3].mean().round(1),'neighbours; the held dipole in the crowd %.3f debye'%z[:,-1].mean())
    say=lambda n,x: print(f'  {n:34s}',' '.join('%8.3f'%v for v in x.mean(0)),' +-',' '.join('%.3f'%v for v in x.std(0,ddof=1)/len(x)**.5))
    say('pairs, the answer alone',z[:,4:10]); say('triples past pairs',z[:,10:16]); say('whole',z[:,16:22]); say('past triples',z[:,16:22]-z[:,4:10]-z[:,10:16])
    M=np.array([l['O'] for l in at]); P=np.array([l['P'] for l in at]); say('the solved pairs\' pulls (P)',P); say('the solved triples\' own pulls (O)',M)
