# law 7's ice at rest at two sides: the frequencies' slope with volume by group, and the zero-point's push
import json,numpy as np
M='/tmp/claude-0/s/584917408965/scratchpad/tmp/melt/'; HB=0.0635078
for z in ('3','6'):
    a,b='21.8593','22.3'; ja,jb=[json.load(open(M+f'spr_{z}_{s}.json')) for s in (a,b)]; wa,wb=[np.sort(np.load(M+f'w_{z}_{s}.npy').ravel()) for s in (a,b)]; n=len(wa)//6
    fa,fb=[HB*10*np.sqrt(np.maximum(w,0)) for w in (wa,wb)]      # hbar omega, kJ/mol
    print(z,'n',n,{k:(ja[k],jb[k]) for k in ja if isinstance(ja[k],(int,float))})
    for nm,s in (('travels (lower half)',slice(0,3*n)),('turnings (upper half)',slice(3*n,None)),('all',slice(None))):
        ea,eb=0.5*fa[s].sum()/n,0.5*fb[s].sum()/n; print('  %-22s mean %6.1f -> %6.1f cm-1; zero-point %.3f -> %.3f kJ/mol a molecule'%(nm,fa[s].mean()*83.5935,fb[s].mean()*83.5935,ea,eb))
print('by bands of the spectrum, 6 cells: the slope of ln omega with ln V (taken as 0.0195 between the two sides)')
wa,wb=[np.sort(np.load(M+f'w_6_{s}.npy').ravel()) for s in ('21.8593','22.3')]; n=len(wa)//6; ok=slice(6,None); dl=0.0195; la,lb=0.5*np.log(np.maximum(wa,1e-9)),0.5*np.log(np.maximum(wb,1e-9)); fa=HB*10*np.sqrt(np.maximum(wa,0))*83.5935
for lo,hi in ((6,360),(360,720),(720,1080),(1080,1440),(1440,1800),(1800,2160),(2160,2700),(2700,3240),(3240,3780),(3780,4320)): print('  modes %4d to %4d: %6.1f to %6.1f cm-1, gamma %.2f'%(lo,hi,fa[lo],fa[hi-1],-(lb-la)[lo:hi].mean()/dl))
print('  the log mean: travels %.2f, turnings %.2f, all %.2f'%(-(lb-la)[6:3*n].mean()/dl,-(lb-la)[3*n:].mean()/dl,-(lb-la)[6:].mean()/dl))
for T in (1,60,120,200,240):
    kT=0.0083144626*T; E=lambda f:(0.5*f/np.tanh(np.minimum(f/(2*kT),300)))      # energy a mode; its push is gamma times it
    e=HB*10*np.sqrt(np.maximum(wa,1e-12)); g=-(lb-la)/dl; p=(E(e)*g)[6:]; q=(kT*g)[6:]; print('  %3d K: push of all %.2f kJ/mol a unit of ln V (travels %.2f, turnings %.2f); classical %.2f'%(T,p.sum()/n,p[:3*n-6].sum()/n,p[3*n-6:].sum()/n,q.sum()/n))
