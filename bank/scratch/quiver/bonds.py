# how far the bonds of ice stand from straight: the angle between the arm and the line to the oxygen it points at, on classical frames, on classical frames with the quiver laid on, and on frames of the spread walk
import json,sys,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'; law=L.Law(D0+'rigid.json'); WID=[0.0302/L.B0,0.1447,0.0883,0.1062]; m=M/M.sum()
def turn(P,R,ax,w): t=np.linalg.norm(w,axis=1); u=np.einsum('na,nac->nc',w/t[:,None],ax); d=P-R[:,None]; c,s=np.cos(t)[:,None,None],np.sin(t)[:,None,None]; return R[:,None]+d*c+np.cross(u[:,None],d)*s+u[:,None]*(np.einsum('nac,nc->na',d,u)[...,None])*(1-c)
def quiver(Y,seed,f=1.0): R=np.einsum('a,nac->nc',m,Y); c=np.random.default_rng(seed).choice([-1.0,1.0],size=(len(Y),6))*f; return turn(Y,R,L.axes(Y,law),c[:,3:]*np.array(WID[1:]))+(c[:,:3]*WID[0])[:,None]
def bonds(Y,box,inner=None):
    O=Y[:,0]; n=len(Y); H=Y[:,1:].reshape(-1,3); ow=np.repeat(np.arange(n),2); out=[]
    for h in range(len(H)):
        w=ow[h]
        if inner is not None and not inner[w]: continue
        d=O-H[h]; d-=box*np.round(d/box); r=np.sqrt((d*d).sum(1)); r[w]=9e9; j=r.argmin(); a=H[h]-O[w]; b=d[j]+a; out.append((r[j]*L.B0,np.arccos(np.clip(a@b/np.linalg.norm(a)/np.linalg.norm(b),-1,1)),np.linalg.norm(b)*L.B0))
    return np.array(out)
def say(tag,B): print('%-34s bonds %6d  O-H...O angle rms %.4f mean %.4f rad  H..O mean %.4f sd %.4f A  O..O mean %.4f sd %.4f A  past 0.5 rad %.3f'%(tag,len(B),(B[:,1]**2).mean()**.5,B[:,1].mean(),B[:,0].mean(),B[:,0].std(),B[:,2].mean(),B[:,2].std(),(B[:,1]>0.5).mean()))
p,idx,B,r,e,f,v=frame('10_MB-polRefOrthogonalIce_Ice_Ih')[4]; pick=[75,62,7,34]; cl=[(L.rigid(r[q]/L.B0,law),B[q]/L.B0) for q in pick]
say('published classical 250 K',np.concatenate([bonds(Y,b) for Y,b in cl])); say('  with the quiver laid on',np.concatenate([bonds(quiver(Y,i),b) for i,(Y,b) in enumerate(cl)]))
for n in ('c240','l240','t240','t120'):
    d=json.load(open(Q+n+'.json')); F=d['frames'][:6]; box=np.array([d['side'],d['side'],400.0])/L.B0 if False else np.array([d['side'],d['side'],400.0])/L.B0; z=[np.array(g['r']).reshape(-1,3,3)/L.B0 for g in F]
    side=np.array([d['side'],d['side'],1e4])/L.B0
    def mid(Y): h=Y[:,0,2]; lo,hi=np.quantile(h,[0.3,0.7]); return (h>lo)&(h<hi)
    say(n+' inner 40%',np.concatenate([bonds(L.rigid(Y,law),side,mid(Y)) for Y in z]))
    if n=='c240': say('  with the quiver laid on',np.concatenate([bonds(quiver(L.rigid(Y,law),i),side,mid(Y)) for i,Y in enumerate(z)]))
