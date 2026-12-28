# the law's pair error summed over the pairs of the published frames: err2liq.py KIND SET NFRAMES [SIG LAM]
import sys,json,time,os,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; sys.path.insert(0,S+'boxes'); sys.argv_=sys.argv[:]; src=open(S+'pub/err2.py').read().split("\nif __name__")[0]; exec(src)
from temps import *
from scipy.linalg import cho_factor,cho_solve
kind,st,cnt=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sig=float(sys.argv[4]) if len(sys.argv)>4 else 0.3; lam=float(sys.argv[5]) if len(sys.argv)>5 else 0.03
B0=LB.B0; X6=np.stack([LB.rigid(x0[:,:3]/B0,law),LB.rigid(x0[:,3:]/B0,law)],1).reshape(-1,6,3)*B0; off=mine-pub; ok=(pub<12)&(R>2.45); X6=X6[ok]; y=off[ok]; f=phi(feat(X6)); F=f.reshape(len(f),9); P8=perms(f)
cf=f'/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/coef2_{sig}_{lam}.npy'
if os.path.exists(cf): al=np.load(cf)
else: K=kern(F,P8,sig).astype(np.float64); al=cho_solve(cho_factor(K+lam*np.eye(len(y))),y); np.save(cf,al)
p,idx,BB,r,e,fo,v=frame(kind)[st]; o=np.argsort(idx); o=o[np.linspace(0,len(o)-1,cnt).round().astype(int)]; res=[]; edges=[2.4,2.6,2.8,3.0,3.2,3.4,3.7,4.0,4.5,5,6,7.5]
for q in o:
    n=r.shape[1]; row=[]
    for ln in (-0.005,0,0.005):
        Y=LB.rigid(r[q]/B0,law)*B0; m=np.einsum('a,nac->nc',M/M.sum(),Y); s=np.exp(ln); Y=Y+((s-1)*m)[:,None]; box=BB[q]*s; O=Y[:,0]; d=O[:,None]-O[None]; sh=-box*np.round(d/box); d=d+sh; rr=np.sqrt((d**2).sum(-1)); i,j=np.where(np.triu((rr<7.5)&(rr>0),1)); A=Y[i]; C=Y[j]-sh[i,j][:,None]; g=phi(feat(np.concatenate([A,C],1))).reshape(len(i),9); k=np.empty(len(i))
        for c in range(0,len(i),2000): k[c:c+2000]=kern(g[c:c+2000],P8,sig)@al
        row.append([k.sum()/n]+[k[(rr[i,j]>=a)&(rr[i,j]<b)].sum()/n for a,b in zip(edges[:-1],edges[1:])]); cnts=[((rr[i,j]>=a)&(rr[i,j]<b)).sum()/n for a,b in zip(edges[:-1],edges[1:])]
    row=np.array(row); res.append(np.stack([row[1],(row[2]-row[0])/0.03])); print(q,'%.4f'%(18.01528*n/(BB[q].prod()*0.602214076)),'sum %.4f slope %.3f'%tuple(res[-1][:,0]),flush=True)
res=np.array(res); m=res.mean(0); s=res.std(0)/len(res)**.5; print('ALL: law less the solves by pairs, kJ/mol a molecule %.4f +- %.4f, slope in ln V %.3f +- %.3f'%(m[0,0],s[0,0],m[1,0],s[1,0]))
for a,b,x,z,c in zip(edges[:-1],edges[1:],m[0,1:],m[1,1:],cnts): print('  %.1f-%.1f  pairs a molecule %.2f  %.4f  slope %.3f'%(a,b,c,x,z))
