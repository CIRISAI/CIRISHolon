# the law's error on a triple, learnt from the published solves, summed over the triples of the published frames: err3liq.py fit NTRAIN SIG LAM | err3liq.py sum KIND SET NFRAMES SIG LAM CUT a/b OUT
import sys,json,time,os,itertools,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; sys.path.insert(0,S+'boxes'); src=open(S+'pub/read3.py').read().split("\nif __name__")[0]; exec(src)
import law7box as LB
from scipy.linalg import cho_factor,cho_solve
law3=LB.Law(S+'boxes/rigid.json'); B0=LB.B0; LAM=1.6; off=mine-pub; ok=(pub<14)&(pub>-25)&(s[:,0]>2.4)&(s[:,2]<8.5)
def phi3(Y): # n,3,3,3 -> n,3,3,3,3 table over molecule pairs: f[m1,m2,a,b]
    A=Y.reshape(len(Y),9,3); d=np.linalg.norm(A[:,:,None]-A[:,None],axis=-1); return np.exp(-(d-3.0)/LAM).astype(np.float32)
W1=np.array([1.0,0.7,0.7],np.float32); W9=np.outer(np.tile(W1,3),np.tile(W1,3))
IU=[(i,j) for i in range(9) for j in range(i+1,9) if i//3!=j//3]; ia=np.array([i for i,j in IU]); ja=np.array([j for i,j in IU]); WW=W9[ia,ja]
PM=[]
for m in itertools.permutations(range(3)):
    for h in itertools.product((0,1),repeat=3):
        o=[]
        for k in range(3): b=3*m[k]; o+= [b,b+1,b+2] if h[k]==0 else [b,b+2,b+1]
        PM.append(np.array(o))
def vec(f): return f[:,ia,ja]*WW
def perms3(f): return [f[:,p][:,:,p][:,ia,ja]*WW for p in PM]
def kern3(F,G48,sig):
    n2=(F**2).sum(1)[:,None]; K=0
    for G in G48: K=K+np.exp(-np.maximum(n2+(G**2).sum(1)[None]-2*F@G.T,0)/(2*sig*sig))
    return K/len(G48)
def stiff(x): return np.stack([LB.rigid(x[:,3*k:3*k+3]/B0,law3)*B0 for k in range(3)],1)
if __name__=='__main__':
    mode=sys.argv[1]; Y0=stiff(x0[ok]); y=off[ok]; so=s[ok]; rng=np.random.default_rng(0); o=rng.permutation(len(y)); te=o[:1500]
    if mode=='fit':
        tr=o[1500:1500+int(sys.argv[2])]; f=phi3(Y0); F=vec(f[te]); G=perms3(f[tr]); T=vec(f[tr])
        for sig in [float(v) for v in sys.argv[3].split(',')]:
            t=time.time(); K=kern3(T,G,sig).astype(np.float64); Kt=kern3(F,G,sig)
            for lam in [float(v) for v in sys.argv[4].split(',')]:
                a=cho_solve(cho_factor(K+lam*np.eye(len(tr))),y[tr]); r=y[te]-Kt@a; print('sig',sig,'lam',lam,'held out rms %.4f of %.4f mean %.4f'%(np.sqrt((r**2).mean()),np.sqrt((y[te]**2).mean()),r.mean()),end=' | ')
                for lo,hi in ((2.4,3.4),(3.4,4),(4,5),(5,6),(6,8.5)): m=(so[te][:,2]>=lo)&(so[te][:,2]<hi); print('%.1f %.3f/%.3f (%.3f)'%(lo,np.sqrt((r[m]**2).mean()),np.sqrt((y[te][m]**2).mean()),y[te][m].mean()),end=' ')
                print('%.0f s'%(time.time()-t),flush=True)
    else:
        from temps import *
        kind,st,cnt,sig,lam,cut,share,OUT=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6]),float(sys.argv[7]),sys.argv[8],sys.argv[9]; a_,b_=[int(v) for v in share.split('/')]
        ntr=9000; tr=o[:ntr]; f=phi3(Y0[tr]); G=perms3(f); cf=S+f'pub/coef3_{sig}_{lam}.npy'
        if os.path.exists(cf): al=np.load(cf)
        else: K=kern3(vec(f),G,sig).astype(np.float64); al=cho_solve(cho_factor(K+lam*np.eye(ntr)),y[tr]); np.save(cf,al)
        p_,idx,BB,r_,e_,fo,v_=frame(kind)[st]; oo=np.argsort(idx); oo=oo[np.linspace(0,len(oo)-1,cnt).round().astype(int)]; edges=[0,3.0,3.2,3.4,3.7,4,4.5,5,5.5,6,7]
        for q in oo[a_-1::b_]:
            t=time.time(); n=r_.shape[1]; out=[]
            for ln in (-0.005,0.005):
                Y=LB.rigid(r_[q]/B0,law3)*B0; m=np.einsum('a,nac->nc',M/M.sum(),Y); sc=np.exp(ln); Y=Y+((sc-1)*m)[:,None]; box=BB[q]*sc; O_=Y[:,0]; d=O_[:,None]-O_[None]; sh=-box*np.round(d/box); d=d+sh; rr=np.sqrt((d**2).sum(-1)); nb=(rr<cut)&(rr>0); T3=[]
                for i in range(n):
                    js=np.where(nb[i]&(np.arange(n)>i))[0]
                    if len(js)<2: continue
                    a,b=np.triu_indices(len(js),1); jj,kk=js[a],js[b]; g=nb[jj,kk]; T3.append(np.stack([np.full(g.sum(),i),jj[g],kk[g]],1))
                T3=np.concatenate(T3); i,j,k=T3.T; Z=np.stack([Y[i],Y[j]-sh[i,j][:,None],Y[k]-sh[i,k][:,None]],1); dd=np.linalg.norm(Z[:,1,0]-Z[:,2,0],axis=1); good=np.abs(dd-rr[j,k])<1e-6; Z=Z[good]; lg=np.max(np.stack([rr[i,j],rr[i,k],rr[j,k]],1),1)[good]; val=np.empty(len(Z))
                for c in range(0,len(Z),1500): val[c:c+1500]=kern3(vec(phi3(Z[c:c+1500])),G,sig)@al
                out.append([val.sum()/n]+[val[(lg>=a)&(lg<b)].sum()/n for a,b in zip(edges[:-1],edges[1:])]+[((lg>=a)&(lg<b)).sum()/n for a,b in zip(edges[:-1],edges[1:])])
            open(OUT,'a').write(json.dumps({'q':int(q),'rho':18.01528*n/(BB[q].prod()*0.602214076),'lo':out[0],'hi':out[1]})+'\n'); print(q,len(Z)/n,'sum %.4f slope %.3f'%((out[0][0]+out[1][0])/2,(out[1][0]-out[0][0])/0.03),'%.0f s'%(time.time()-t),flush=True)
