# the published liquid's frames at a held pressure: the law's energy less the published one, frame by frame, for the shift of the density by the frames' own swings; usage liqF.py KIND SET N LAW OUT a/b
import sys,json,subprocess,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
TERMS=[(1,0,0),(0,0,1),(2,0,0),(0,0,2),(1,1,0),(1,0,1),(3,0,0),(0,0,3),(2,1,0),(2,0,1),(1,1,1),(1,0,2),(4,0,0),(0,0,4),(3,0,1),(2,0,2),(1,0,3),(2,2,0),(3,1,0),(2,1,1),(1,1,2),(5,0,0),(6,0,0)]   # x1^a x2^b t^c and its mirror
def mono(x):
    a,b,t=x[:,0],x[:,1],x[:,2]; return np.stack([(a**i*b**j+b**i*a**j)*t**k if (i,j)!=(0,0) else t**k for i,j,k in TERMS],1)
def slopes(x):   # by arm 1, arm 2, angle
    a,b,t=x[:,0],x[:,1],x[:,2]; d=lambda u,n:n*u**(n-1) if n else 0*u; z=[]
    for i,j,k in TERMS:
        if (i,j)==(0,0): z.append((0*a,0*a,d(t,k)))
        else: z.append(((d(a,i)*b**j+b**i*d(a,j))*t**k,(a**i*d(b,j)+d(b,i)*a**j)*t**k,(a**i*b**j+b**i*a**j)*d(t,k)))
    return np.stack([np.stack(q,1) for q in z],2)   # water, coordinate, term
if __name__=='__main__':
    kind,st,cnt,name,OUT,share=sys.argv[1:7]; a,b=[int(x) for x in share.split('/')]; law=L.Law(D0+name+'.json'); p,idx,B,r,e,f,v=frame(kind)[int(st)]; o=np.argsort(idx); o=o[np.linspace(0,len(o)-1,int(cnt)).round().astype(int)]
    done={tuple(json.loads(l)['at']) for l in open(OUT)} if os.path.exists(OUT) else set(); arm0=law.arm; ang0=2*np.arctan2(law.sin,law.cos)
    for q in o[a-1::b]:
        if (int(st),int(q)) in done: continue
        t0=time.time(); X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); d=X[:,1:]-X[:,:1]; l=np.linalg.norm(d,axis=-1); u=d/l[:,:,None]; c=(u[:,0]*u[:,1]).sum(-1); ang=np.arccos(c); s=np.sin(ang); x=np.concatenate([l-arm0,(ang-ang0)[:,None]],1)
        Y=L.rigid(X,law); E,pt=L.energy(law,Y,box=box,parts=True); tmp=D0+f'tmp_F_{kind[3:14]}_{a}of{b}'; json.dump([{'key':0,'box':box.tolist(),'r':Y.ravel().tolist()}],open(tmp+'.in','w')); subprocess.run(['node',D0+'flexpull.mjs',tmp+'.in',tmp+'.out'],check=True); T=json.load(open(tmp+'.out'))[0]; P=np.array(T['P'])+np.array(T['O'])
        G=f[q]*EV*L.B0   # kJ/mol a bohr
        n1=(u[:,0]*c[:,None]-u[:,1])/s[:,None]; n2=(u[:,1]*c[:,None]-u[:,0])/s[:,None]   # outward, the angle grows
        dU=-np.stack([(G[:,1]*u[:,0]).sum(1),(G[:,2]*u[:,1]).sum(1),0.5*((G[:,1]*n1).sum(1)*l[:,0]+(G[:,2]*n2).sum(1)*l[:,1])],1); inter=P[:,:3]+P[:,3:]*x; Z=slopes(x); y=dU-inter; w=np.array([1.0,1.0,1.0])
        A=np.einsum('nct,ncu->tu',Z,Z); bb=np.einsum('nct,nc->t',Z,y); rec={'at':[int(st),int(q)],'n':n,'V':float(B[q].prod()),'pub':float(e[q]*EV),'stiff':float(E*L.KJ),'parts':{k:float(z*L.KJ) for k,z in pt.items()},'lin':float((P[:,:3]*x).sum()),'cur':float((0.5*P[:,3:]*x*x).sum()),'whole':float(np.sum(T['W'])),'mono':mono(x).sum(0).tolist(),'A':A.tolist(),'b':bb.tolist(),'yy':float((y*y).sum())}
        open(OUT,'a').write(json.dumps(rec)+'\n'); print(st,q,'%.4f'%(18.01528*n/(B[q].prod()*0.602214076)),'pub %.3f stiff %.3f lin %.3f cur %.3f'%tuple(z/n for z in (rec['pub'],rec['stiff'],rec['lin'],rec['cur'])),'%.0f s'%(time.time()-t0),flush=True)
