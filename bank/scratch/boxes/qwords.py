# the published crystals with every water moved by one draw of the quiver, both sides: the level read on every water, and what the formed laws give for it, at three scales; usage: qwords.py KIND SET LAWS OUT a/b [n]
import sys,json,os,time,subprocess,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,st,names,OUT,share=sys.argv[1:6]; a,b=[int(x) for x in share.split('/')]; k=int(sys.argv[6]) if len(sys.argv)>6 else 6; laws={n:L.Law(D0+n+'.json') for n in names.split(',')}; law0=laws['rigid']; F=frame(kind); EPS=0.005
WID=[0.0302/L.B0,0.1447,0.0883,0.1062]; p,idx,B,r,e,f,v=F[int(st)]; o=[q for q in np.argsort(idx) if idx[q]>=30 or len(e)<50]; o=np.array(o)[np.linspace(0,len(o)-1,k).round().astype(int)]; todo=[(int(q),sg) for q in o for sg in (1,-1)]
done={tuple(json.loads(l)['at']) for l in open(OUT)} if os.path.exists(OUT) else set(); m=M/M.sum()
def turn(P,R,ax,w):   # every water by the vector w in its own axes, about its middle
    t=np.linalg.norm(w,axis=1); u=np.einsum('na,nac->nc',w/t[:,None],ax); d=P-R[:,None]; c,s=np.cos(t)[:,None,None],np.sin(t)[:,None,None]; return R[:,None]+d*c+np.cross(u[:,None],d)*s+u[:,None]*(np.einsum('nac,nc->na',d,u)[...,None])*(1-c)
for q,sg in todo[a-1::b]:
    if (int(st),q,sg) in done: continue
    t0=time.time(); X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); Y=L.rigid(X,law0); R=np.einsum('a,nac->nc',m,Y); g=np.random.default_rng(1000*int(st)+q); c=g.choice([-1.0,1.0],size=(n,6))*sg; Y=turn(Y,R,L.axes(Y,law0),c[:,3:]*np.array(WID[1:]))+(c[:,:3]*WID[0])[:,None]; R=np.einsum('a,nac->nc',m,Y)
    out={'at':[int(st),q,sg]}; J=[]
    for i,h in enumerate((-EPS,0,EPS)):
        sc=np.exp(h); Z=Y+((sc-1)*R)[:,None]; J.append({'key':h,'box':(box*sc).tolist(),'r':Z.ravel().tolist()})
        for nm,law in laws.items(): out.setdefault(nm,[]).append(L.energy(law,Z,box=box*sc)*L.KJ/n)
    tmp=D0+f'tmp_q_{a}'; json.dump(J,open(tmp+'.in','w')); subprocess.run(['node',D0+'flexpull.mjs',tmp+'.in',tmp+'.out'],check=True); T=json.load(open(tmp+'.out')); out['whole']=[float(np.mean(t['W'])) for t in T]; out['A']=[float(np.mean(t['A'])) for t in T]; out['pull']=np.mean([np.array(t['P'])+np.array(t['O']) for t in T],axis=(0,1)).tolist()
    open(OUT,'a').write(json.dumps(out)+'\n'); sl=lambda u:(u[-1]-u[0])/(6*EPS)
    print(st,q,sg,'stiff %.3f slope %.3f | level %.3f slope %.3f'%(out['rigid'][1],sl(out['rigid']),out['whole'][1],sl(out['whole'])),*['| %s %.3f slope %.3f'%(z,out[z][1]-out['rigid'][1],sl(out[z])-sl(out['rigid'])) for z in laws if z!='rigid'],'%.0f s'%(time.time()-t0),flush=True)
