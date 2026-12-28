import json,numpy as np,math,sys,glob
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/run6/'
for b in sys.argv[1:]:
    F=json.load(open(S+f'fr6_{b}.json')); P=[]; w=[]
    for f in F:
        z=np.array(f['r']).reshape(-1,3,3)[:,0,2]; z=z-z.mean(); P.append(np.histogram(z,np.arange(-14,14.5,1.0))[0]*18.01528*1.66053907/f['side']**2); w.append(math.sqrt(12*z.var()))
    P=np.array(P).mean(0); print(b,len(F),'side',F[0]['side'],'thickness by the spread %.2f'%np.mean(w),'rho by it %.4f'%(600*18.01528*1.66053907/F[0]['side']**2/np.mean(w)),'\n   ',np.round((P+P[::-1])/2,2)[:14])
