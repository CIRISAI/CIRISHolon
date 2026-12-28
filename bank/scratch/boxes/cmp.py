# the published crystals beside the law: energy and its slope by the volume with every water's shape held; usage: cmp.py KIND SETS FRAMES LAW OUT a/b
import sys,json,subprocess,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,which,cnt,name,OUT,share=sys.argv[1:7]; a,b=[int(x) for x in share.split('/')]; law=L.Law(D0+name+'.json'); EPS=0.005; F=frame(kind); todo=[]
for s in [int(x) for x in which.split(',')]:
    p,idx,B,r,e,f,v=F[s]; o=[q for q in np.argsort(idx) if idx[q]>=30 or len(e)<50]; k=int(cnt); todo+=[(s,q) for q in np.array(o)[np.linspace(0,len(o)-1,k).round().astype(int)]]
done=set()
if os.path.exists(OUT): done={tuple(json.loads(l)['at']) for l in open(OUT)}
arm0=law.arm; ang0=2*np.arctan2(law.sin,law.cos)
for s,q in todo[a-1::b]:
    if (s,int(q)) in done: continue
    t0=time.time(); p,idx,B,r,e,f,v=F[s]; X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); R=np.einsum('a,nac->nc',M/M.sum(),X); d=X[:,1:]-X[:,:1]; l=np.linalg.norm(d,axis=-1); ang=np.arccos((d[:,0]*d[:,1]).sum(-1)/l[:,0]/l[:,1]); x=np.concatenate([l-arm0,(ang-ang0)[:,None]],1)
    win=((r[q]-(R*L.B0)[:,None])*f[q]).sum()/n*EV; W=np.trace(v[q])/n*EV-win; Y=L.rigid(X,law); E=[]; J=[]
    for g in (-EPS,0,EPS):
        sc=np.exp(g); Z=Y+((sc-1)*R)[:,None]; t,pt=L.energy(law,Z,box=box*sc,parts=True); E.append([t*L.KJ/n]+[pt[k]*L.KJ/n for k in ('six','walls','pair','charges','bend','near','far')])
        if g: J.append({'key':g,'box':(box*sc).tolist(),'r':Z.ravel().tolist()})
    tmp=D0+f'tmp_{name}_{a}'; json.dump(J,open(tmp+'.in','w')); subprocess.run(['node',D0+'flexpull.mjs',tmp+'.in',tmp+'.out'],check=True); T=json.load(open(tmp+'.out')); P=[np.array(t['P'])+np.array(t['O']) for t in T]; A=[np.array(t['A']) for t in T]; Wh=[np.array(t['W']) for t in T]
    lin=[(u[:,:3]*x).sum(1).mean() for u in P]; cur=[(0.5*u[:,3:]*x*x).sum(1).mean() for u in P]
    rec={'at':[s,int(q)],'idx':int(idx[q]),'rho':18.01528/(B[q].prod()*0.602214076/n),'pub':[float(e[q]/n*EV),-W/3],'E':E,'lin':lin,'cur':cur,'A':[float(u.mean()) for u in A],'whole':[float(u.mean()) for u in Wh],'mean_x':x.mean(0).tolist(),'mom':[float(np.mean(m)) for m in (x[:,:2]**2,x[:,:2]**3,x[:,:2]**4,x[:,0]*x[:,1],x[:,2]**2,x[:,2]**3,(x[:,0]+x[:,1])*x[:,2],(x[:,0]**2+x[:,1]**2)*x[:,2],(x[:,0]+x[:,1])*x[:,2]**2)],'pull':[float(z) for z in 0.5*(P[0]+P[1]).mean(0)]}
    open(OUT,'a').write(json.dumps(rec)+'\n'); h=2*3*EPS; sl=lambda u:(u[-1]-u[0])/h
    print(s,q,'rho %.4f'%rec['rho'],'published E %.3f slope %.3f'%tuple(rec['pub']),'| law stiff %.3f slope %.3f, arms lin %.3f %.3f cur %.3f %.3f'%(E[1][0],sl([z[0] for z in E]),np.mean(lin),sl(lin),np.mean(cur),sl(cur)),'| slope law less published %.3f'%(sl([z[0] for z in E])+sl(lin)+sl(cur)-rec['pub'][1]),'%.0f s'%(time.time()-t0),flush=True)
