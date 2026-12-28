# the final law's densest place: settled densities of the thick slabs (1,200 waters), a smooth curve through them, its top by leaving walks out at random; real water's own densities by the same fit for a reader's check
import re,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'; P=re.compile(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-?[\d.]+) kJ/mol')
def read(f): return np.array([[float(x) for x in P.match(l).groups()] for l in open(f) if P.match(l)])
FROM={240:200,250:150,260:100,270:90,280:60,300:60,320:60,340:50,360:50}; REAL={240:None,250:0.99134,260:0.99707,270:0.99954,280:0.99991,300:0.99656,320:0.98943,340:0.97954,360:0.96740}
W={}
for T,a in FROM.items():
    F=sorted(glob.glob(D+('cold/t%d_*.txt'%T if T<255 else 'ten/t%d_*.txt'%T)))
    v=[read(f) for f in F]; W[T]=np.array([x[x[:,0]>a,1].mean() for x in v if len(x) and x[-1,0]>a+15]); 
    print(T,'K past',a,'ps:',len(W[T]),'walks %.4f +- %.4f'%(W[T].mean(),W[T].std(ddof=1)/len(W[T])**.5),' real',REAL[T])
def top(T,y,e,deg):
    x=(np.array(T)-290)/50; A=np.vander(x,deg+1); w=1/np.array(e); c,*_=np.linalg.lstsq(A*w[:,None],np.array(y)*w,rcond=None); g=np.linspace(-1.1,0.4,3001); f=np.polyval(c,g); q=np.where((f[1:-1]>f[:-2])&(f[1:-1]>=f[2:]))[0]+1; k=q[f[q].argmax()] if len(q) else -1; chi=(((A@c-y)*w)**2).sum(); return (290+50*g[k],f[k],chi) if k>0 else (np.nan,np.nan,chi)
rng=np.random.default_rng(1); pool=np.sqrt(np.mean([W[T].var(ddof=1) for T in W]))
for Ts in ([240,250,260,270,280,300],[240,250,260,270,280,300,320],[240,250,260,270,280,300,320,340,360]):
    m=np.array([W[T].mean() for T in Ts]); e=np.array([pool/len(W[T])**.5 for T in Ts])
    for d in (2,3,4):
        t,r,chi=top(Ts,m,e,d); B=np.array([top(Ts,m+e*rng.normal(size=len(Ts)),e,d)[:2] for _ in range(2000)]); print('through',Ts[0],'to',Ts[-1],'degree',d,': densest at %.0f K (middle two thirds %.0f to %.0f), %.4f g/cm3, chi square %.1f of %d'%(t,*np.nanpercentile(B[:,0],(16,84)),r,chi,len(Ts)-d-1),' share of draws that have a densest place between 235 and 310 K: %.3f'%np.mean(np.isfinite(B[:,0])))
print('scatter of a walk',round(pool,4))
R={T:v for T,v in REAL.items() if v}; 
for Ts in ([250,260,270,280,300],[250,260,270,280,300,320],[250,260,270,280,300,320,340,360]):
    for d in (2,3,4):
        if len(Ts)-d-1>0: print('real water by the same fit through',Ts[0],'to',Ts[-1],'degree',d,'%.1f K'%top(Ts,np.array([R[T] for T in Ts]),np.full(len(Ts),1e-3),d)[0])
for a,b in ((240,260),(250,260),(280,260),(300,260)): d=W[b].mean()-W[a].mean(); e=(W[a].var(ddof=1)/len(W[a])+W[b].var(ddof=1)/len(W[b]))**.5; print('%d K less %d K: %+.4f +- %.4f'%(b,a,d,e))
