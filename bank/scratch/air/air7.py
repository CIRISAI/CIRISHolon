# the gas laws once more, with the pairs far apart (far/got) beside the near places: the mid laws' energies, the far pull held, then the second virials
# usage: air7.py "N2 N2,Ar Ar,..." [OUTFOLDER]
import sys,json,glob,time,os,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); arg=sys.argv[1:]; sys.argv=['x']; import air6_mid as M, five as F5, gas
OUT=A+(arg[1] if len(arg)>1 else 'ends/far')+'/'; os.makedirs(OUT,exist_ok=True)
# the last step past second order with functions between the two, times what the wider space and the plain solve say of it far out: over 7 angstrom the two sides meet
RHO=dict.fromkeys(('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'),1.0)   # argon in aug-cc-pVTZ says 1.02 +- 0.03 at 7 and 0.96 +- 0.06 at 9 angstrom (far/arfar.txt)
def far(kind,w):
    L=[r for r in json.load(open(A+'far/far.json')) if r['kind']==kind]; R={}
    for f in glob.glob(A+'far/got/far*_*.jsonl'):
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); R[r['i']]=r
    P=[r for r in L if r['i'] in R]; e=[]
    for p in P: r=R[p['i']]; hf=r['d'][0] if 'Ar' in kind else r['Q'][0]; e.append(hf+r['Q'][1]+w*(r['Q'][1]-r['T'][1])+RHO[kind]*(r['d'][2]+r['d'][3]-r['d'][1]))
    return P,np.array(e)
def fitted(C,e,Cf,ef,lam,top=40.0,folds=8):   # the near places in folds, the far ones in every forming
    w=1/(0.003+0.01*np.abs(np.minimum(e,0))+0.03*np.maximum(e,0)); ok=e<top; C=C[ok]; y0=e[ok]; w=w[ok]; wf=1/(0.0002+0.02*np.abs(ef)) if len(ef) else np.zeros(0)
    N=np.concatenate([C*w[:,None],Cf*wf[:,None]]) if len(ef) else C*w[:,None]; y=np.concatenate([y0*w,ef*wf]); s=np.sqrt((N**2).sum(0)); N=N/s; n=len(y0); I=np.eye(N.shape[1]); more=np.arange(n,len(y))
    R=lambda tr:np.linalg.solve(N[tr].T@N[tr]+lam*I,N[tr].T@y[tr])/s
    o=np.random.default_rng(0).permutation(n); out=np.zeros(n)
    for f in range(folds): te=o[f::folds]; tr=np.concatenate([np.setdiff1d(o,te),more]); out[te]=C[te]@R(tr)-y0[te]
    c=R(np.arange(len(y))); return c,C@c-y0,out,y0,(Cf@c-ef if len(ef) else ef)
REAL={'N2 N2':(-10.3,-4.55,6.28),'O2 O2':(-21.74,-15.47,-3.65),'Ar Ar':(-21.2,-15.18,-3.82)}
if __name__=='__main__':
    for kd in arg[0].split(','):
        t0=time.time(); e,t,w,old=M.energies5(kd); w0=float(np.mean(w[-3:])) if np.ndim(w) else float(w); P,ef=far(kd,w0 if kd!='Ar Ar' else 0.9); best=None
        if kd=='Ar Ar':     # argon: the near step is laid from the wider space up to 5 angstrom and held at its last share past it; past 6 angstrom the share goes over to the far one
            g=np.array([p['r'] for p in t['P']])*0.529177210903; k=np.clip((g-5.0)/2.0,0,1); st=M.steps(kd,t); e=e-st+st*(1-k)+k*RHO[kd]*t['mid']
        if kd=='N2 Ar': g=np.array([p['r'] for p in t['P']])*0.529177210903; k=np.clip((g-5.0)/2.0,0,1); st=M.steps(kd,t); e=e-st+st*(1-k)+k*RHO[kd]*t['mid']
        for s in ((0.55,0.7,1.35,1.6) if kd!='Ar Ar' else (0.5,)):
            G=F5.geo(kd,t['P'],s); H=F5.geo(kd,P,s) if P else None
            for rates in ((1.8,2.6,3.6),(2.0,3.0,4.0),(2.4,3.4),(1.6,2.2,3.0)):
                C,nm=F5.cols5(kd,*G,rates); Cf=F5.cols5(kd,*H,rates)[0] if P else np.zeros((0,C.shape[1]))
                for lam in (1e-8,1e-7,1e-6,1e-5,1e-4,1e-3):
                    c,l,f,y,lf=fitted(C,e,Cf,ef,lam); lo=y<2; q=np.sqrt((f[lo]**2).mean()); qf=np.sqrt(((lf/(0.0002+0.02*np.abs(ef)))**2).mean()) if P else 0; z=q*(1+0.1*max(0,qf-1))
                    if best is None or z<best[0]: best=(z,s,rates,lam,c,l,f,y,nm,lf,q,qf)
        z,s,rates,lam,c,l,f,y,nm,lf,q,qf=best; lo=y<2; json.dump(dict(kind=kd,s=s,names=nm,c=c.tolist()),open(OUT+'law5_'+kd.replace(' ','_')+'.json','w')); gas.A=OUT; law=gas.Law(kd); gas.A=A; T,W,la,lb=gas.turned(law,8,8); r=np.linspace(3.0,6,121); u=law.u(gas.lay(la,T[:,0],0*T[:,0]),gas.lay(lb,T[:,1],T[:,2]),r); iso=W@u
        rr=np.array([7,8,9,10.5,12,14.]); m=(W@law.u(gas.lay(la,T[:,0],0*T[:,0]),gas.lay(lb,T[:,1],T[:,2]),rr))
        print('%-6s %3d places and %d far, second sites %.2f, rates %s, lam %.0e, left %.4f folds %.4f; far left %.2f of their widths; least %.3f kJ/mol at %.2f A, of the mean %.3f at %.2f A; r^6 of the mean at 7, 8, 9, 10.5, 12, 14 A: %s; B at 273, 300, 373 K %s | real %s; %.0f s'%(kd,len(e),len(P),s,rates,lam,np.sqrt((l[lo]**2).mean()),q,qf,u.min(),r[np.unravel_index(u.argmin(),u.shape)[1]],iso.min(),r[iso.argmin()],' '.join('%.1f'%x for x in -m*(rr/0.529177210903)**6/2625.4996),[round(float(gas.virial(law,x)),2) for x in (273.15,300,373.15)],REAL.get(kd),time.time()-t0),flush=True)
