# the frequencies of a rest from its springs, the drop to the exact rest, and the free energies: classical and with the count
import sys, json, numpy as np
f=sys.argv[1]; Ts=[float(x) for x in sys.argv[2].split(',')]
j=json.load(open(f)); n=j['n']; N=6*n; H=np.fromfile(f+'.H.bin').reshape(N,N); Q=np.fromfile(f+'.Q.bin')
MO,MH=15.9994,1.00794; h=np.radians(103.93659596153364/2); o=0.9665126781437391; M=MO+2*MH
at=np.array([[0,0,0],[o*np.cos(h),o*np.sin(h),0],[o*np.cos(h),-o*np.sin(h),0]]); m=np.array([MO,MH,MH]); at-= (m[:,None]*at).sum(0)/M
I=[sum(m[i]*((at[i]**2).sum()-at[i][k]**2) for i in range(3)) for k in range(3)]
w=np.tile(np.array([M]*3+I),n); D=H/np.sqrt(w[:,None]*w[None,:]); lam,V=np.linalg.eigh(D)
g=V.T@(Q/np.sqrt(w)); ok=lam>1e-3*np.median(lam); drop=-0.5*np.sum(g[ok]**2/lam[ok])
om=np.sqrt(np.maximum(lam,0)*100.0); hb=0.06350779923502961; kB=0.0083144626
print('%s: lowest %s ... highest %.1f /cm; under 0: %d; soft left out %d; drop to the exact rest %.2e kJ/mol a water'%(f,' '.join('%.4f'%x for x in lam[:5]),om[-1]/(2*np.pi)*33.35641,(lam<0).sum(),(~ok).sum(),drop/n))
U=j['U']+drop; res=dict(name=f,n=n,U0=U/n,modes=int(ok.sum()))
for T in Ts:
    kt=kB*T; x=hb*om[ok]/kt; Fc=(kt*np.log(x)).sum()/n; Fq=(kt*np.log(2*np.sinh(x/2))).sum()/n; Eq=(kt*0.5*x/np.tanh(x/2)).sum()/n
    res[str(T)]=dict(Fcl=U/n+Fc, Fq=U/n+Fq, add=Fq-Fc, Eq=U/n+Eq)
    print('  %5.1f K  classical F %.5f  counted F %.5f  the count adds %.5f  counted energy %.5f'%(T,U/n+Fc,U/n+Fq,Fq-Fc,U/n+Eq))
json.dump(res,open(f+'.sum.json','w'))
