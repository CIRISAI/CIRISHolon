# what another pair function changes in the kept frames: python pairdelta.py box STEP     writes pd_<box>.npy: frame, rho, per molecule energies of each form less the base
import sys; box=sys.argv[1]; step=int(sys.argv[2]) if len(sys.argv)>2 else 2; sys.argv=['x','0']; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/law7')
import io,contextlib,os,pickle
with contextlib.redirect_stdout(io.StringIO()):
    src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/law7/pairform.py').read().split('K=float(')[0]; exec(src)
F6=json.load(open(S+'tmp/whole/final.json')); fin={tuple(np.round(np.array(p[4:])-np.tile(np.array(p[4:7]),6),6)) for p in F6['pairs']}; own=np.array([tuple(np.round(c-np.tile(c[:3],6),6)) in fin for c in M['c']])
def solve_(X,w,y,ridges=(1e-7,1e-8,1e-9)):
    s=1/np.sqrt((X**2).mean(0)); s[~np.isfinite(s)]=1; Z=X*s*w[:,None]; N=Z.T@Z; g=Z.T@(w*y); best=None
    for lam in ridges:
        L=np.linalg.cholesky(N+lam*len(g)*np.eye(len(g))); x=np.linalg.solve(L.T,np.linalg.solve(L,g)); H=np.linalg.solve(L,Z.T); h=(H**2).sum(0); k=w>0; q=(((Z@x-w*y)[k]/(1-h[k]))**2).mean()
        if best is None or q<best[0]: best=(q,lam,x*s)
    return best
forms=[('base: as shipped, its rows','as shipped',base_w*own),('as shipped, every twin','as shipped',base_w),('six powers','six powers',base_w),('degree 6','degree 6',base_w),('with O to O','with O to O',base_w),('with O to O, richer','with O to O, richer',base_w),('degree 6 and both','degree 6 and both',base_w)]
cache=S+'tmp/boxes/pairforms.pkl'
if os.path.exists(cache): W_=pickle.load(open(cache,'rb'))
else: W_=[solve_(F[k](M),w,M['y']) for _,k,w in forms]; pickle.dump(W_,open(cache,'wb'))
if box=='fit':
    for (n,_,_),b in zip(forms,W_): print(n,'ridge',b[1],'left %.4f'%(math.sqrt(b[0])*KJ))
    sys.exit()
FR=json.load(open(S+f'tmp/boxes/{box}.json')); out=[]
for fr in FR[8::step]:
    n=fr['n']; r=np.array(fr['r']).reshape(n,3,3)/B; Lb=fr['side']/B; O=r[:,0]; d=O[None]-O[:,None]; sh=-Lb*np.round(d[...,:2]/Lb); d[...,:2]+=sh; R=np.linalg.norm(d,axis=-1); i,j=np.where(np.triu(R<14.0,1)); C=np.zeros((len(i),2,3,3)); C[:,0]=r[i]-O[i][:,None]; C[:,1]=r[j]-O[i][:,None]; C[:,1,:,:2]+=sh[i,j][:,None]
    con,R_,W,z,nn=contacts(C.reshape(-1,18)); G=dict(con=con,R=R_,W=W,z=z,n=nn); e=[]; keep={}
    for (nm_,k,_),b in zip(forms,W_):
        X=keep.get(k); X=F[k](G) if X is None else X; keep[k]=X; e.append((X@b[2])*KJ)
    e=np.array(e); lo,hi=fr['floor'],fr['ceil']; zz=np.array(fr['r']).reshape(n,3,3)[:,0,2]; q=(hi-lo)/4; mid=(zz>lo+q)&(zz<hi-q); per=np.zeros((len(forms),n)); 
    for a in range(len(forms)): np.add.at(per[a],i,e[a]/2); np.add.at(per[a],j,e[a]/2)
    rho=mid.sum()*18.01528*1.66053907/(fr['side']**2*2*q); near=[((R_*B>=a)&(R_*B<b_)).sum()/n for a,b_ in ((0,3.3),(3.3,3.7),(3.7,4.2),(4.2,4.8))]; out.append([fr['ps'],rho,*per.sum(1)/n,*per[:,mid].mean(1),*near])
np.save(S+f'tmp/boxes/pd_{box}.npy',np.array(out)); print(box,len(out),'frames')
