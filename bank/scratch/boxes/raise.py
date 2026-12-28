# what the quiver raises the law by on the published crystals at every temperature and volume: the law's energy at the places, and the mean of its two sides; usage raise.py KIND SETS N LAW OUT a/b
import sys,json,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,which,cnt,name,OUT,share=sys.argv[1:7]; a,b=[int(x) for x in share.split('/')]; law=L.Law(D0+name+'.json'); F=frame(kind); m=M/M.sum(); T0={4:250,5:300,10:200,11:150,0:250,1:150,2:200,3:300,6:250,7:200,8:150,9:300} if 'Ih' in kind else {0:298}
W240=np.array([0.0302/L.B0,0.1447,0.0883,0.1062]); IN=np.array([18.0106,0.6139,1.7750+0*1,1.1546])   # amu, amu A2 about x, y, z of the stiff water
def widths(T):   # the springs that the widths at 240 K stand for, carried to another temperature
    w=W240.copy(); w[0]*=L.B0; k=0.0083144626; h2=2*16.857629*0.01196266; out=[]
    for s,i in zip(w,IN):
        g=lambda f,t: h2/(i*k*t)/(4*f*f)*(f/np.tanh(f)-1); lo,hi=1e-4,40.0
        if g(lo,240.0)<s*s: f=1e-3
        else:
            for _ in range(80): f=(lo*hi)**0.5; lo,hi=(f,hi) if g(f,240.0)>s*s else (lo,f)
        out.append(g(f*240.0/T,T)**0.5)
    out[0]/=L.B0; return np.array(out)
def turn(P,R,ax,w): t=np.linalg.norm(w,axis=1); u=np.einsum('na,nac->nc',w/t[:,None],ax); d=P-R[:,None]; c,s=np.cos(t)[:,None,None],np.sin(t)[:,None,None]; return R[:,None]+d*c+np.cross(u[:,None],d)*s+u[:,None]*(np.einsum('nac,nc->na',d,u)[...,None])*(1-c)
if __name__=='__main__':
    todo=[]
    for s in [int(x) for x in which.split(',')]:
        p,idx,B,r,e,f,v=F[s]; o=[q for q in np.argsort(idx) if idx[q]>=30 or len(e)<50]; todo+=[(s,int(q)) for q in np.array(o)[np.linspace(0,len(o)-1,int(cnt)).round().astype(int)]]
    done={tuple(json.loads(l)['at']) for l in open(OUT)} if os.path.exists(OUT) else set(); o=None
    for s,q in sorted(todo,key=lambda z:(z[1]*7919+z[0])%1009)[a-1::b]:
        if (s,q) in done: continue
        t=time.time(); p,idx,B,r,e,f,v=F[s]; X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); Y=L.rigid(X,law); R=np.einsum('a,nac->nc',m,Y); w=widths(T0[s]); c=np.random.default_rng(1000*s+q).choice([-1.0,1.0],size=(n,6)); ax=L.axes(Y,law)
        E=[L.energy(law,Z,box=box)*L.KJ/n for Z in (Y,*[turn(Y,R,ax,g*c[:,3:]*w[1:])+(g*c[:,:3]*w[0])[:,None] for g in (1,-1)])]
        open(OUT,'a').write(json.dumps({'at':[s,q],'T':T0[s],'v':float(box.prod()*L.B0**3/n),'pub':float(e[q]/n*EV),'E':E})+'\n'); print(s,q,T0[s],'%.4f'%(18.01528/(B[q].prod()*0.602214076/n)),np.round(E,3),'raise %.3f'%((E[1]+E[2])/2-E[0]),'%.1f s'%(time.time()-t),flush=True)
