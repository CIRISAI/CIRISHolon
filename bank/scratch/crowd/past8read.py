import json,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
for f in sorted(glob.glob(D+'past8_*_*.jsonl')):
    L=[json.loads(l) for l in open(f) if l.strip().endswith(']')]; A=np.array([l[3] for l in L]); n=len(A); sem=lambda x:x.std(ddof=1)/n**.5; sl=lambda M:(M[:,2]-M[:,1])/0.06
    print(f.split('/')[-1],n,'waters of',np.mean([l[2] for l in L]).round(1),'neighbours')
    for nm,k in(('x8',(0,1,2)),('law',(3,4,5))): print('   %-4s pairs %.2f, triples %.3f ± %.3f (slope %.2f ± %.2f), past triples %.3f ± %.3f (slope %.2f ± %.2f)'%(nm,A[:,0,k[0]].mean(),A[:,0,k[1]].mean(),sem(A[:,0,k[1]]),sl(A[:,:,k[1]]).mean(),sem(sl(A[:,:,k[1]])),A[:,0,k[2]].mean(),sem(A[:,0,k[2]]),sl(A[:,:,k[2]]).mean(),sem(sl(A[:,:,k[2]]))))
    d=A[:,:,2]-A[:,:,5]; print('   past triples, x8 less the law: %.3f ± %.3f kJ/mol a molecule; slope %.2f ± %.2f'%(d[:,0].mean(),sem(d[:,0]),sl(d).mean(),sem(sl(d))))
