# which one bending point a water holds the 360 solved fours best: the softening, the seat, the size, three orders or all; means by phase with the counts of paths and stars
import json,sys,itertools,time,numpy as np
from scipy.optimize import least_squares
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; argv=sys.argv; sys.argv=['x']; exec(open(D+'crowd.py').read().split("if __name__=='__main__':")[0]); sys.argv=argv
z=np.load(D+'fours360.npz'); E,G,name,kind=z['E'],z['G'],z['name'],z['kind']; S_={}
for k in(0,1):
    for l in open(D+f'cloud/solved_{k}.jsonl'): r=json.loads(l); S_[r['i']]=r
L=json.load(open(D+'cloud/list.json')); I=sorted(S_); P=np.array([np.array(L[i]['P']).reshape(4,3,3) for i in I]); stars=np.array([L[i]['stars'] for i in I]); paths=np.array([L[i]['paths'] for i in I])
def soft(r2,rs):
    r=np.sqrt(r2); u=r2/rs**2; near=r<rs; return np.where(near,(4.375-u*(5.25-1.875*u))/rs**3,1/(r2*r)),np.where(near,(10.5-7.5*u)/rs**5,3/(r2*r2*r))
def ans(P,par,orders):      # par: softening, seat of the bending past the charge's seat, size, share of the dipole's square
    rs,ds,size,qs2=par; Ax=axes(P); n,m=P.shape[:2]; seat=P[:,:,0]+Ax[...,2]*d; at=P[:,:,0]+Ax[...,2]*(d+ds); al=size*np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool); q=np.array([-2*q0,q0,q0])
    v=at[:,:,None,None]-src[:,None]; b1,_=soft(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),rs); F=np.einsum('nimk,nimkx,k,im->nix',b1,v,q,(~same).astype(float))
    v=at[:,:,None]-at[:,None]; b1,b2=soft(np.where(same[None],1.0,(v**2).sum(-1)),rs); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]
    m0=np.einsum('nmij,nmj->nmi',al,F); tot=m0; mk=m0
    for _ in range(orders-1): mk=np.einsum('nmij,nmj->nmi',al,np.einsum('nmkij,nkj->nmi',T,mk)); tot=tot+mk
    return -0.5*qs2*(F*tot).sum((1,2))*KJ
def four(P,par,orders):
    out=0.0
    for m in(2,3,4):
        for t in itertools.combinations(range(4),m): out=out+(-1)**(4-m)*ans(P[:,list(t)],par,orders)
    return out
def scaled(P,ln): O=P[:,:,:1]; return O*np.exp(ln/3)+(P-O)
Pu,Pd=scaled(P,0.01),scaled(P,-0.01)
def both(par,orders): return four(P,par,orders),(four(Pu,par,orders)-four(Pd,par,orders))/0.02
def say(tag,par,orders):
    e,g=both(par,orders); t='%-26s %s'%(tag,np.round(par,3)); out=[]
    for nm in('rest','ice240','liq300'):
        a=[0,0,0,0]
        for kd in('path','star'):
            k=(name==nm)&(kind==kd); cnt=(18 if kd=='path' else 4) if nm!='liq300' else np.mean(paths[k] if kd=='path' else stars[k]); de=E[k]-e[k]; dg=G[k]-g[k]; n=k.sum(); a[0]+=cnt*de.mean(); a[1]+=(cnt*de.std(ddof=1))**2/n; a[2]+=cnt*dg.mean(); a[3]+=(cnt*dg.std(ddof=1))**2/n
        out.append('%s %.2f ± %.2f, slope %.2f ± %.2f'%(nm,a[0],a[1]**.5,a[2],a[3]**.5))
    print(t,'| rms left %.3f of %.3f, slopes %.3f of %.3f | solved less it, a molecule: '%(((E-e)**2).mean()**.5,(E**2).mean()**.5,((G-g)**2).mean()**.5,(G**2).mean()**.5)+'; '.join(out),flush=True)
if __name__=='__main__':
    t0=time.time(); say('law 7',[3.8,0,1,1],3); say('law 7, all orders (9)',[3.8,0,1,1],9)
    for rs in (3.0,3.4,4.2,4.6,5.0): say('softening alone',[rs,0,1,1],3)
    for tag,free in (('softening, size',[0,2]),('softening, seat',[0,1]),('softening, seat, size',[0,1,2]),('softening, seat, size, charge',[0,1,2,3])):
        for orders in (3,):
            def f(x): p=[3.8,0.0,1.0,1.0]; [p.__setitem__(i,v) for i,v in zip(free,x)]; e,g=both(p,orders); return np.concatenate([(e-E)/0.05,(g-G)/0.2])
            r=least_squares(f,[[3.8,0.0,1.0,1.0][i] for i in free],diff_step=1e-2,max_nfev=20); p=[3.8,0.0,1.0,1.0]; [p.__setitem__(i,v) for i,v in zip(free,r.x)]; say(tag,p,orders)
    print(round(time.time()-t0),'s')
