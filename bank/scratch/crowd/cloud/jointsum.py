# how a molecule's neighbours pull its two arms with their own arms as long as they stand, less the same at the rigid ones: by pairs and by triples
# second order in aug-cc-pVDZ, each cluster in its own functions; places by joint_places.mjs
# usage: jointsum.py PLACES.json OUT.jsonl A/B PROCESSES     slice A of B of the molecules (two spreads each); a place that stands in OUT is passed over
import json,sys,time,os,itertools
from concurrent.futures import ProcessPoolExecutor
KJ=2625.499639479163; H=0.2265398977419864; BAS='aug-cc-pvdz'; NEAR=6.8; MOVES=[(0,0),(-H,0),(H,0),(0,-H),(0,H)]
def shape(w,d):
    o=w[:3]; u=[[w[3*a+i]-o[i] for i in range(3)] for a in (1,2)]; r=[sum(x*x for x in v)**.5 for v in u]; e=[[x/r[a] for x in u[a]] for a in (0,1)]
    z=[e[0][i]+e[1][i] for i in range(3)]; x=[e[0][i]-e[1][i] for i in range(3)]; nz=sum(v*v for v in z)**.5; nx=sum(v*v for v in x)**.5; import math
    t=math.atan2(nx,nz)+0.5*(d[2] if len(d)>2 else 0.0); s,c=math.sin(t),math.cos(t); out=list(o)
    for a,g in ((0,1),(1,-1)): out+=[o[i]+(r[a]+d[a])*(g*s*x[i]/nx+c*z[i]/nz) for i in range(3)]
    return out
def e(ws):
    from pyscf import gto,scf,df,lib
    from pyscf.mp.dfmp2 import DFMP2
    lib.num_threads(1); at=[('O' if a==0 else 'H',tuple(w[3*a:3*a+3])) for w in ws for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis=BAS,verbose=0,max_memory=3000); f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-10; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return f.e_tot,f.e_tot+p.e_corr
def job(a):
    p,ks,far,m=a; w=lambda k:p['x'][9*k:9*k+9]; return (ks,far,m),e([shape(w(0),MOVES[m])]+[shape(w(k),p['arms'][k]) if far else w(k) for k in ks])
def four(z): return [(z[2]-z[1])/(2*H),(z[4]-z[3])/(2*H),(z[2]+z[1]-2*z[0])/H**2,(z[4]+z[3]-2*z[0])/H**2]
if __name__=='__main__':
    P=json.load(open(sys.argv[1]))['places']; one,of=map(int,sys.argv[3].split('/')); NP=int(sys.argv[4]); done=set()
    if os.path.exists(sys.argv[2]): done={(r['name'],r['frame'],r['w'],r['ln']) for r in map(json.loads,open(sys.argv[2]))}
    with ProcessPoolExecutor(NP) as ex:
        for i,p in enumerate(P):
            if (i//2)%of!=one-1 or (p['name'],p['frame'],p['w'],p['ln']) in done: continue
            t=time.time(); far=[sum((p['x'][9*k+c]-p['x'][c])**2 for c in range(3))**.5 for k in range(17)]; first=[k for k in range(1,17) if far[k]<NEAR]
            sets=[(k,) for k in range(1,17)]+[jk for jk in itertools.combinations(range(1,17),2) if jk[0] in first or jk[1] in first]
            E=dict(ex.map(job,[(p,(),0,m) for m in range(5)]+[(p,s,f,m) for s in sets for f in (0,1) for m in range(5)],chunksize=5)); own=lambda m,o:E[(),0,m][o]
            def pull(s,f,o):
                g=lambda m:E[s,f,m][o]-own(m,o) if len(s)==1 else E[s,f,m][o]-E[s[:1],f,m][o]-E[s[1:],f,m][o]+own(m,o)
                return [round(v*KJ,5) for v in four([g(m) for m in range(5)])]
            with open(sys.argv[2],'a') as h: h.write(json.dumps(dict(name=p['name'],frame=p['frame'],w=p['w'],ln=p['ln'],first=first,s=round(time.time()-t),sets=[dict(set=s,rest=[pull(s,0,0),pull(s,0,1)],longer=[pull(s,1,0),pull(s,1,1)]) for s in sets]))+'\n')
            print(p['name'],p['frame'],p['w'],p['ln'],len(first),'near',len(sets),'sets',round(time.time()-t),'s',flush=True)
