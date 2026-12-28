# the crystal's own spring on one water, by law 7: the block of the springs' matrix at a molecule, in mass-weighted travels and turnings, against the whole band
import json,numpy as np
M='/tmp/claude-0/s/584917408965/scratchpad/tmp/melt/'; HB=0.0635078; C=HB*10*83.5935
for s in ('21.8593','22.3'):
    j=json.load(open(M+f'spr_3_{s}.json')); H=np.fromfile(M+f'spr_3_{s}.f64'); N=int(round(len(H)**0.5)); H=H.reshape(N,N); n=N//6; H=0.5*(H+H.T)
    w=np.linalg.eigvalsh(H); D=np.array([H[6*i:6*i+6,6*i:6*i+6] for i in range(n)]); d=np.array([np.diag(x) for x in D])
    print(s,'n',n,'eigen range',w.min(),w.max(),'diagonal by coordinate',d.mean(0).round(3))
    print('  einstein frequencies by coordinate, cm-1:',(C*np.sqrt(d.mean(0))).round(1),' scatter over waters',(C*(np.sqrt(d)).std(0)).round(1))
    f=C*np.sqrt(np.maximum(w,0)); print('  band: travels mean %.1f rms %.1f; turnings mean %.1f rms %.1f, from %.0f to %.0f'%(f[6:3*n].mean(),(f[6:3*n]**2).mean()**.5,f[3*n:].mean(),(f[3*n:]**2).mean()**.5,f[3*n],f[-1]))
    h,e=np.histogram(f,bins=np.arange(0,1200,50)); print('  a molecule a 50 cm-1:',' '.join(f'{int(a)}:{b/n:.2f}' for a,b in zip(e,h)))
