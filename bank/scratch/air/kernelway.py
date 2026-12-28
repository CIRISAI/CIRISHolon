# two N2 as a kernel tier would solve them (the pair's own functions throughout): the field in aug-cc-pVQZ, second order by the cubes of aug-cc-pVTZ and aug-cc-pVQZ, the step past it in aug-cc-pVDZ; the second virial by the same law's form, beside the finished law's; and what each piece is worth
import sys,json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); sys.argv=['x']; import air7 as Z, air6_mid as M, five as F5, gas
kd='N2 N2'; e0,t,w,old=M.energies5(kd); P,ef0=Z.far(kd,float(np.mean(w)) if np.ndim(w) else float(w)); st=M.steps(kd,t); print('weight of the finished law',np.round(np.mean(w),4),'the cubes 0.7297; places',len(e0),'of them with the plain step',int((~np.isnan(t['plain'])).sum()),'far',len(P))
F={}
import glob
for f in glob.glob(A+'far/got/far*_*.jsonl'):
    for l in open(f):
        if l.strip().endswith('}'): r=json.loads(l); F[r['i']]=r
c2=np.array([F[p['i']]['Q'][0]+(64*F[p['i']]['Q'][1]-27*F[p['i']]['T'][1])/37+(F[p['i']]['d'][2]+F[p['i']]['d'][3]-F[p['i']]['d'][1]) for p in P])
def law(e,ef,name,only=None):
    k=np.ones(len(e),bool) if only is None else only; PP=[p for p,x in zip(t['P'],k) if x]; best=None
    for s in (1.35,0.7):
        G=F5.geo(kd,PP,s); H=F5.geo(kd,P,s)
        for rates in ((2.4,3.4),(1.8,2.6,3.6)):
            C,nm=F5.cols5(kd,*G,rates); Cf=F5.cols5(kd,*H,rates)[0]
            for lam in (1e-7,1e-6,1e-5,1e-4):
                c,l,f,y,lf=Z.fitted(C,e[k],Cf,ef,lam); lo=y<2; q=np.sqrt((f[lo]**2).mean())
                if best is None or q<best[0]: best=(q,s,rates,lam,c,nm)
    q,s,rates,lam,c,nm=best; json.dump(dict(kind=kd,s=s,names=nm,c=c.tolist()),open(A+'ends/kernelway/law5_N2_N2.json','w')); gas.A=A+'ends/kernelway/'; L=gas.Law(kd); gas.A=A
    print('%-66s %3d places, sites %.2f, rates %s, lam %.0e, folds %.4f; B at 273, 300, 373 K %s'%(name,k.sum(),s,rates,lam,q,[round(float(gas.virial(L,x)),2) for x in (273.15,300,373.15)]),flush=True)
import os; os.makedirs(A+'ends/kernelway',exist_ok=True)
cub=old-st   # hf + cubes
has=~np.isnan(t['plain']); pl=np.where(has,np.nan_to_num(t['plain']),st/1.007)
law(e0,ef0,'the finished law\'s energies')
law(cub+st,c2,'the cubes for second order')
law(cub+pl,c2,'the cubes and the step in aug-cc-pVDZ')
law(cub+pl,c2,'the same, places with the plain step solved alone',has)
