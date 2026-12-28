# what quantum arms hold past classical ones on the published frames, by every water's own pull: armsF.py T GLOB
import sys,json,glob,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); from liqF import TERMS,mono; KB=0.0083144626
def lone(files):   # the lone water's surface from the published forces, in the liqF lines
    R=[json.loads(l) for g in files for f in sorted(glob.glob(g)) for l in open(f)]; A=sum(np.array(r['A']) for r in R); b=sum(np.array(r['b']) for r in R); s=np.sqrt(np.diag(A)); return np.linalg.lstsq(A/np.outer(s,s),b/s,rcond=1e-12)[0]/s
def grid(m,T):   # Gauss-Hermite places about the least place, the weights exp(-V/kT)
    be=1/(KB*T); k=[2*m[2]*1.0,2*m[2]*1.0,2*m[3]]; x,w=np.polynomial.hermite_e.hermegauss(12); X=np.array(np.meshgrid(x,x,x,indexing='ij')).reshape(3,-1).T; W=np.array([a*b*c for a in w for b in w for c in w]); c0=np.zeros(3)
    for _ in range(40):
        h=1e-4; g=np.array([(V1(m,c0+h*np.eye(3)[i])-V1(m,c0-h*np.eye(3)[i]))/(2*h) for i in range(3)]); c0=c0-g/np.array(k)*0.9
    sg=1/np.sqrt(be*np.array(k)); Y=c0+X*sg; lw=-be*(mono(Y)@m)+0.5*(X**2).sum(1); lw-=lw.max(); p=W*np.exp(lw); return Y,p/p.sum(),c0
def V1(m,x): return float((mono(x[None])@m)[0])
def Fcl(P,Y,p,T):
    be=1/(KB*T); e=P[:,:3]@Y.T+0.5*(P[:,3:]@(Y**2).T); e0=e.min(1,keepdims=True); return e0[:,0]-np.log((np.exp(-be*(e-e0))*p).sum(1))/be
if __name__=='__main__':
    T=float(sys.argv[1]); m=lone([D0+'runs/liqF298_*.jsonl']); Y,p,c0=grid(m,T); print('least place of the lone water past the rest arm, bohr and rad',c0.round(4),'classical mean',(p@Y).round(4),'spread',np.sqrt(p@Y**2-(p@Y)**2).round(4))
    R=[np.load(f) for g in sys.argv[2:] for f in sorted(glob.glob(g))]; n=len(R[0]['W']); V=np.array([float(r['V']) for r in R]); lv=np.log(V); be=1/(KB*T); 
    F=[];Q=[];Li=[];Cu=[];G=[]
    for r in R:
        P=r['P']+r['O']; F.append(Fcl(P,Y,p,T).sum()); Q.append(r['W'].sum()); Li.append((P[:,:3]*r['x']).sum()); Cu.append(0.5*(P[:,3:]*r['x']**2).sum()); G.append(P.mean(0))
    F,Q,Li,Cu=[np.array(z) for z in (F,Q,Li,Cu)]; G=np.array(G); c=lambda a,b:np.mean((a-a.mean())*(b-b.mean())); rng=np.random.default_rng(2)
    print(len(R),'frames, sd ln V %.4f, bulk stiffness kT/(V var) %.2f GPa'%(lv.std(),KB*T/(V.mean()*0.602214076)/lv.var()))
    for nm,z in (('classical arms, free energy',F),('quantum arms, level',Q),('quantum less classical',Q-F),('linear, at the places',Li),('curves, at the places',Cu)):
        s=[]; 
        for _ in range(300): k=rng.integers(0,len(R),len(R)); s.append(np.mean((lv[k]-lv[k].mean())*(z[k]-z[k].mean()))/np.var(lv[k])/n)
        print('%-30s mean %.4f a molecule; slope in ln V %.3f +- %.3f; first-order shift of ln V %.4f +- %.4f; sd of the box %.2f'%(nm,z.mean()/n,c(lv,z)/lv.var()/n,np.std(s),-be*c(lv,z),be*np.std(s)*n*lv.var(),z.std()))
    print('mean pull',G.mean(0).round(2))
