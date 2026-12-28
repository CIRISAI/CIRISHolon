import sys,json,glob,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); KB=0.0083144626
R=[json.loads(l) for g in sys.argv[2:] for f in sorted(glob.glob(g)) for l in open(f)]; T=float(sys.argv[1]); A=sum(np.array(r['A']) for r in R); b=sum(np.array(r['b']) for r in R); s=np.sqrt(np.diag(A)); m=np.linalg.lstsq(A/np.outer(s,s),b/s,rcond=1e-12)[0]/s; tot=sum(r['yy'] for r in R); print(len(R),'frames; the lone water from the forces: springs',m[2]*2*1.0,m[3]*2,'left',np.sqrt(max(tot-b@m,0)/(3*sum(r['n'] for r in R))),'of',np.sqrt(tot/(3*sum(r['n'] for r in R))))
n=R[0]['n']; V=np.array([r['V'] for r in R]); lv=np.log(V); pub=np.array([r['pub'] for r in R]); one=np.array([np.array(r['mono'])@m for r in R]); st=np.array([r['stiff'] for r in R]); lin=np.array([r['lin'] for r in R]); cur=np.array([r['cur'] for r in R]); dU=st+lin+cur+one-pub
print('mean a molecule: law less published %.4f +- %.4f; lone waters bent %.4f; sd of dU, all the box %.2f kJ/mol; sd ln V %.4f'%(dU.mean()/n,dU.std()/n/len(R)**.5,one.mean()/n,dU.std(),lv.std()))
be=1/(KB*T); c=lambda a,b:np.mean((a-a.mean())*(b-b.mean()))
rng=np.random.default_rng(1); full=-be*c(lv,dU); w=np.exp(-be*(dU-dU.mean())); w/=w.sum(); boot=[]; 
for _ in range(400):
    k=rng.integers(0,len(R),len(R)); boot.append(-be*np.mean((lv[k]-lv[k].mean())*(dU[k]-dU[k].mean())))
print('shift of ln V by the law, first order %.4f +- %.4f (density %+.2f%%); by weights %.4f, of %.1f frames; slope of dU a molecule in ln V %.3f'%(full,np.std(boot),-100*full,(w*lv).sum()-lv.mean(),1/(w**2).sum(),c(lv,dU)/c(lv,lv)/n))
for tag,x in (('stiff',st),('lin',lin),('cur',cur),('lone',one),('published',-pub)): print('   part %-10s first order %.4f, slope a molecule %.3f'%(tag,-be*c(lv,x),c(lv,x)/c(lv,lv)/n))
