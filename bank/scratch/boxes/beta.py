# the kernel's law's mean springs over the published model's own classical frames: for any law, mean(force of the law x published force) = kT x mean spring of the law; so the law's slope along the published force, over that force squared, is the ratio of the springs
import sys,json,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,which,cnt,names,OUT,share=sys.argv[1:7]; a,b=[int(x) for x in share.split('/')]; laws={n:L.Law(D0+n+'.json') for n in names.split(',')}; law=laws[names.split(',')[0]]; F=frame(kind); m=M/M.sum()
def turn(P,R,ax,w):
    t=np.linalg.norm(w,axis=1)+1e-300; u=np.einsum('na,nac->nc',w/t[:,None],ax); d=P-R[:,None]; c,s=np.cos(t)[:,None,None],np.sin(t)[:,None,None]
    return R[:,None]+d*c+np.cross(u[:,None],d)*s+u[:,None]*(np.einsum('nac,nc->na',d,u)[...,None])*(1-c)
todo=[]
for s in [int(x) for x in which.split(',')]:
    p,idx,B,r,e,f,v=F[s]; o=[q for q in np.argsort(idx) if idx[q]>=30 or len(e)<50]; todo+=[(s,int(q)) for q in np.array(o)[np.linspace(0,len(o)-1,int(cnt)).round().astype(int)]]
for s,q in sorted(todo,key=lambda z:(z[1]*7919+z[0])%1009)[a-1::b]:
    t0=time.time(); p,idx,B,r,e,f,v=F[s]; X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); Y=L.rigid(X,law); G=f[q]*EV   # kJ/mol/A
    R=np.einsum('a,nac->nc',m,X); ax=L.axes(Y,law); net=G.sum(1); tor=np.einsum('nc,nac->na',np.cross((X-R[:,None])*L.B0,G).sum(1),ax); Ry=np.einsum('a,nac->nc',m,Y); out={}
    moves=[('travel',lambda h:Y+(h*net)[:,None]/L.B0,net,0.02)]+[('turn%d'%k,lambda h,k=k:turn(Y,Ry,ax,h*np.outer(tor[:,k],np.eye(3)[k])),tor[:,k],0.02) for k in range(3)]
    for tag,mv,g,amp in moves:
        h=amp/np.sqrt((g**2).mean()*(3 if tag=='travel' else 1)); pub=(g**2).sum()
        out[tag]=[float(pub/n)]+[float(-(L.energy(w,mv(h),box=box)-L.energy(w,mv(-h),box=box))*L.KJ/(2*h)/pub) for w in laws.values()]
    open(OUT,'a').write(json.dumps({'at':[s,q],'n':n,'names':list(laws),'b':out})+'\n'); print(s,q,{k:np.round(z,3).tolist() for k,z in out.items()},'%.0f s'%(time.time()-t0),flush=True)
