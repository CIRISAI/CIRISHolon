# the three-point answer fitted again, now to the 360 solved fours: energies and slopes in ln V; what is left, by phase and kind
import json,sys,itertools,time,numpy as np
from scipy.optimize import least_squares
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; argv=sys.argv; sys.argv=['x']; exec(open(D+'crowd.py').read().split("if __name__=='__main__':")[0]); sys.argv=argv; d0=d
src=open(D+'past7.py').read(); s1=src.index('def past(X,W)'); s0=src.index('def lawans'); exec(src[s0:s1])
z=np.load(D+'fours360.npz'); E,G,name,kind=z['E'],z['G'],z['name'],z['kind']; S_={}
for k in(0,1):
    for l in open(D+f'cloud/solved_{k}.jsonl'): r=json.loads(l); S_[r['i']]=r
L=json.load(open(D+'cloud/list.json')); I=sorted(S_); P=np.array([np.array(L[i]['P']).reshape(4,3,3) for i in I]); stars=np.array([L[i]['stars'] for i in I]); paths=np.array([L[i]['paths'] for i in I])
T3=np.array([[S_[i]['three'][k][0] for k in range(4)] for i in I]); G3=np.array([[S_[i]['three'][k][1] for k in range(4)] for i in I])
def damp(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
def three(P,PAR):
    Ax=axes(P); aL,aT,w1,w2,wf,size,ds=PAR; n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); S=P.reshape(n,N,3); W=np.tile([w1,w2,w2],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL*size,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3)
    qq=q0*(arm*c-d0)/(arm*c-d0-ds); qs=np.array([-2*qq,qq,qq]); src=np.stack([P[:,:,0]+Ax[...,2]*(d0+ds),P[:,:,1],P[:,:,2]],2)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); Q=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,qs,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=Q.reshape(n,3*N); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).sum(-1)*KJ
def words(P,x):
    e={t:three(P[:,list(t)],x) for m in(2,3,4) for t in itertools.combinations(range(4),m)}; t3=[e[t]-sum(e[s] for s in itertools.combinations(t,2)) for t in itertools.combinations(range(4),3)]; return np.stack(t3,1),e[0,1,2,3]-sum(t3)-sum(e[s] for s in itertools.combinations(range(4),2))
def scaled(P,ln): O=P[:,:,:1]; return O*np.exp(ln/3)+(P-O)
Pu,Pd=scaled(P,0.01),scaled(P,-0.01)
def all_(x): u,d_=words(Pu,x),words(Pd,x); return (u[1]+d_[1])/2,(u[1]-d_[1])/0.02,(u[0]+d_[0])/2
def say(tag,x):
    e,g,t=all_(x); out=[]
    for nm in('rest','ice240','liq300'):
        a=[0,0,0,0]
        for kd in('path','star'):
            k=(name==nm)&(kind==kd); cnt=(18 if kd=='path' else 4) if nm!='liq300' else np.mean(paths[k] if kd=='path' else stars[k]); de=E[k]-e[k]; dg=G[k]-g[k]; n=k.sum(); a[0]+=cnt*de.mean(); a[1]+=(cnt*de.std(ddof=1))**2/n; a[2]+=cnt*dg.mean(); a[3]+=(cnt*dg.std(ddof=1))**2/n
        out.append('%s %.2f ± %.2f, slope %.2f ± %.2f'%(nm,a[0],a[1]**.5,a[2],a[3]**.5))
    print(tag,np.round(x,3),'| fours left %.3f of %.3f, slopes %.3f of %.3f, triples %.2f of %.2f |'%(((E-e)**2).mean()**.5,(E**2).mean()**.5,((G-g)**2).mean()**.5,(G**2).mean()**.5,((T3-t)**2).mean()**.5,(T3**2).mean()**.5),'; '.join(out),flush=True)
if __name__=='__main__':
    t0=time.time(); x7=np.load(D+'x7.npy'); say('x7',x7); lo=[0.1,0.1,0.5,0.5,0.3,0.4,-0.45]; hi=[9,6,6,6,3.5,2.0,0.6]
    def f(x): e,g,t=all_(x); return np.concatenate([(e-E)/0.04,(g-G)/0.16])
    r=least_squares(f,x7,diff_step=1e-3,bounds=(lo,hi),max_nfev=12); say('x8',r.x); np.save(D+'x8.npy',r.x); print(round(time.time()-t0),'s')
