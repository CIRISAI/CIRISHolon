# the pull on a water's arms by the three points' answer (x7.npy), with that water's charges and bending taken at its moved arms from the kernel's solves in fields; beside solved fours, triples and pairs (grad4.py)
import json,sys,glob,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; argv=sys.argv; sys.argv=['x']; exec(open(D+'crowd.py').read().split("if __name__=='__main__':")[0]); sys.argv=argv; d0=d; X7=np.load(D+'x7.npy')
def damp(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
def tables(x):      # for each of the 7 places: charges, their places in the water's axes, and the three sites with their bending, in the water's axes
    aL,aT,w1,w2,wf,size,ds=x; Q,S,AA=[],[],[]
    for n,(a,b,t) in enumerate(by):
        r=[arm+a,arm+b]; g=half+0.5*t; u=[np.array([np.sin(g),0,np.cos(g)]),np.array([-np.sin(g),0,np.cos(g)])]; p=[r[0]*u[0],r[1]*u[1]]; z=d0+ds; M=np.array([[p[0][0],p[1][0]],[p[0][2]-z,p[1][2]-z]]); q1,q2=np.linalg.solve(M,[mu[n,0],mu[n,2]]); Q.append([-(q1+q2),q1,q2]); S.append([[0,0,z],p[0],p[1]])
        tot=BE[n]*size; dl=[a,b]; aH=[]      # what the arm's length adds to the bending sits on that arm's hydrogen, along the bond and across it
        for k in(0,1): L=aL+SLO[0]*size*dl[k]; T=aT+SLO[1]*size*dl[k]; aH.append(T*np.eye(3)+(L-T)*np.outer(u[k],u[k]))
        AA.append([tot-aH[0]-aH[1],aH[0],aH[1]])
    return np.array(Q),np.array(S),np.array(AA),np.array([w1,w2,w2]),wf
SLO=(7.43*HON if (HON:=1.0) else 0,1.63)
def build(P,Ax,T,who,p):      # n sets of m waters; water `who` (index or None) at place p
    Q,S,AA,Wd,wf=T; n,m=P.shape[:2]; idx=np.zeros(m,int); 
    if who is not None: idx[who]=p
    O=P[:,:,0]; loc=S[idx]; pts=O[:,:,None]+np.einsum('nmij,mkj->nmki',Ax,loc); sites=pts.copy(); sites[:,:,0]=O; q=Q[idx]; al=np.einsum('nmij,mkjl,nmol->nmkio',Ax,AA[idx],Ax); return sites,pts,q,al
def energy7(P,Ax,T,who=None,p=0):
    n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); sites,pts,q,al=build(P,Ax,T,who,p); S_=sites.reshape(n,N,3); al=al.reshape(n,N,3,3); W=np.tile(T[3],m)
    v=S_[:,:,None,None]-pts[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,mk,im->nix',f1/r**3,v,q,(~same).astype(float))
    v=S_[:,:,None]-S_[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,T[4]*np.sqrt(W[:,None]*W[None])[None]); t=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-t.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*N); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).sum(-1)*KJ
def slopes(P,T,w):   # pulls on water w's arms and angle of the whole set, n,3 and curves
    Ax=axes(P); e=np.stack([energy7(P,Ax,T,w,p) for p in range(7)],-1); return np.stack([(e[:,2]-e[:,1])/(2*h),(e[:,4]-e[:,3])/(2*h),(e[:,6]-e[:,5])/(2*ht)],-1),np.stack([(e[:,1]+e[:,2]-2*e[:,0])/h**2,(e[:,3]+e[:,4]-2*e[:,0])/h**2,(e[:,5]+e[:,6]-2*e[:,0])/ht**2],-1)
if __name__=='__main__':
    P=np.load(D+(argv[1] if len(argv)>1 else 'P24.npy')); L={a['i']:a for f in glob.glob(D+(argv[2] if len(argv)>2 else 'g4_24.jsonl')) for a in map(json.loads,open(f))}; I=sorted(L); P=P[I]; T=tables(X7); out={}
    for m in (2,3,4):
        for S in itertools.combinations(range(4),m):
            for w in range(m): out[S,S[w]]=slopes(P[:,list(S)],T,w)[0]
    def part(S,w): return sum((-1)**(len(S)-m)*out[t,w] for m in range(2,len(S)+1) for t in itertools.combinations(S,m) if w in t)
    f=np.concatenate([part((0,1,2,3),w) for w in range(4)]); s=np.concatenate([[L[i]['four'][2+w] for i in I] for w in range(4)]); a=np.concatenate([f[:,0],f[:,1]]); b=np.concatenate([s[:,0],s[:,1]])
    print(len(I),'fours: pull on an arm past triples: solved rms %.3f, answer %.3f, left %.3f, slope %.2f, r %.2f; sum over the arms of a four: solved %.3f, answer %.3f; |angle| solved %.3f'%((b**2).mean()**.5,(a**2).mean()**.5,((a-b)**2).mean()**.5,(a@b)/(a@a),np.corrcoef(a,b)[0,1],b.mean()*8,a.mean()*8,(s[:,2]**2).mean()**.5))
    C3=list(itertools.combinations(range(4),3)); t=np.concatenate([part(S,w) for S in C3 for w in S]); u=np.concatenate([[L[i]['three'][k][2+w] for i in I] for k,S in enumerate(C3) for w in S]); a=t[:,:2].ravel(); b=u[:,:2].ravel(); print('triples: solved rms %.3f, answer %.3f, left %.3f, slope %.2f, r %.2f; mean solved %.3f answer %.3f'%((b**2).mean()**.5,(a**2).mean()**.5,((a-b)**2).mean()**.5,(a@b)/(a@a),np.corrcoef(a,b)[0,1],b.mean(),a.mean()))
