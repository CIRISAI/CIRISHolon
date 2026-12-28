import json,numpy as np,math
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'
for b in ('b33.0','b32.0','b31.0','b30.1'):
    F=json.load(open(S+b+'.json'))[10:]; h=F[0]['ceil']-F[0]['floor']; z=np.array([np.array(f['r']).reshape(-1,3,3)[:,0,2] for f in F])-F[0]['floor']; n=z.shape[1]; e=np.arange(0,h+0.5,1.0); H=np.array([np.histogram(q,e)[0] for q in z]).mean(0)*18.01528*1.66053907/(24*24)
    m=((z>h/4)&(z<3*h/4)).sum(1)*18.01528*1.66053907/(24*24*h/2); k=len(m)//5; B=m[:5*k].reshape(5,k).mean(1); lo=np.percentile(z,0.3); hi=h-np.percentile(z,99.7)
    print(b,'frames',len(F),'middle %.4f ± %.4f'%(m.mean(),B.std(ddof=1)/math.sqrt(5)),'free at the walls %.2f %.2f'%(lo,hi),'by the angstrom',np.round(H,2))
