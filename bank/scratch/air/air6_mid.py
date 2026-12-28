# the gas laws with second order's end carried from aug-cc-pVQZ and aug-cc-pV5Z: one weight a kind (argon's pair by its own distances), then the five-site law and the second virials
# usage: air6.py "N2 N2,Ar Ar,..."
import sys,json,time,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import five as F5, gas, limread as LR; from gather import table, rows, LIST; from sitelaw import STEP
W0={}; PRE='law5mid_'
# the plain step in aug-cc-pVTZ over that in aug-cc-pVDZ, by kinds (wide.py)
WIDE={'N2 N2':1.007,'N2 O2':0.948,'O2 O2':0.852}
def ends(kind):
    out,_=rows(); k=sorted((q for q in out if q[0]==kind),key=lambda q:q[1]); T,Q=[np.array([out[q][x][1] for q in k]) for x in 'TQ']; t=table(kind); R=LR.lim(); got=LR.weight(kind,R)
    if kind=='Ar Ar': v=sorted(got[3],key=lambda r:r['gap']); g=np.array([p['gap'] for p in t['P']]); w=np.interp(g,[r['gap'] for r in v],[(r['q5']-r['Q'][1]+(r['P'][0]-r['Q'][0]))/(r['Q'][1]-r['T'][1]) for r in v])
    elif got: w=got[0]
    else: w={'N2 O2':0.978,'O2 O2':0.978}.get(kind,0.95)
    return t,t['hf']+Q+w*(Q-T),w,t['hf']+t['mp']
def steps(kind,t):
    r=STEP.get(kind) or 1.6
    if kind in WIDE:   # the plain step where it is solved, a line of the solve's parts elsewhere, times the wider space over the first
        import stepfit as SF
        ii,o=SF.line(kind,*SF.load()[:2]); c=o['three' if kind in ('N2 N2','H2O N2') else 'two'][0]; d=t['d']; X=np.stack([d[:,2]+d[:,3]-d[:,1],d[:,1],d[:,3]],1)[:,:len(c)]; return np.where(np.isnan(t['plain']),X@c,np.nan_to_num(t['plain']))*WIDE[kind]
    if kind!='Ar Ar': return np.where(np.isnan(t['plain']),t['mid']*(1+r)/2,(t['mid']+np.nan_to_num(t['plain']))/2)
    D={}
    for f in ('ar_both.jsonl','ar_both2.jsonl'):
        for l in open(A+f): r=json.loads(l); D.setdefault((r['mode'],r['space']),{})[r['gap']]=r['step']
    mr={p['gap']:m for p,m in zip(t['P'],t['mid'])}; c=sorted(set(D[('mid','tz')])&set(D[('plain','tz')])); f=[np.log((D[('mid','tz')][g]+D[('plain','tz')][g])/2/mr[g]) for g in c]; return t['mid']*np.exp(np.interp([p['gap'] for p in t['P']],c,f))
def energies5(kind): t,e2,w,old=ends(kind); return e2+steps(kind,t),t,w,old+steps(kind,t)
if __name__=='__main__':
    REAL={'N2 N2':(-10.3,-4.55,6.28),'O2 O2':(-21.74,-15.47,-3.65),'Ar Ar':(-21.2,-15.18,-3.82)}
    for kd in sys.argv[1].split(','):
        t0=time.time(); e,t,w,old=energies5(kd); best=None
        for s in ((0.55,0.7,1.35,1.6) if kd!='Ar Ar' else (0.5,)):
            G=F5.geo(kd,t['P'],s)
            for rates in ((1.8,2.6,3.6),(2.0,3.0,4.0),(2.4,3.4)):
                C,nm=F5.cols5(kd,*G,rates)
                for lam in (1e-8,1e-6,1e-5,1e-4,1e-3):
                    c,l,f,y=F5.fitted(C,e,lam); lo=y<2; q=np.sqrt((f[lo]**2).mean())
                    if best is None or q<best[0]: best=(q,s,rates,lam,c,l,f,y,nm)
        q,s,rates,lam,c,l,f,y,nm=best; lo=y<2; json.dump(dict(kind=kd,s=s,names=nm,c=c.tolist()),open(A+PRE+kd.replace(' ','_')+'.json','w')); law=gas.Law(kd); T,W,la,lb=gas.turned(law,8,8); r=np.linspace(3.0,6,121); u=law.u(gas.lay(la,T[:,0],0*T[:,0]),gas.lay(lb,T[:,1],T[:,2]),r); iso=W@u
        m=e<2; print('%-6s %3d places, weight %s, left %.4f folds %.4f; the ends move the well by %.4f; least %.3f kJ/mol at %.2f A, of the mean %.3f at %.2f A; B at 273, 300, 373 K %s | real %s; %.0f s'%(kd,len(e),np.round(np.mean(w),3),np.sqrt((l[lo]**2).mean()),q,(e-old)[e<0.6*e.min()].mean(),u.min(),r[np.unravel_index(u.argmin(),u.shape)[1]],iso.min(),r[iso.argmin()],[round(float(gas.virial(law,x)),2) for x in (273.15,300,373.15)],REAL.get(kd),time.time()-t0),flush=True)
