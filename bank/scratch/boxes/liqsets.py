import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); from temps import *
for kind in ('00_dlpoly_278K','00_dlpoly_298K','00_dlpoly_318K','00_dlpoly_368K','01_MB-polRefLiquidHighPressure_298K'):
    for q,(p,i,B,r,e,f,v) in enumerate(frame(kind)):
        k=i>=0; n=r.shape[1]; R=np.einsum('a,fnac->fnc',M/M.sum(),r); win=((r-R[:,:,None])*f).sum((2,3)).mean(1)*EV; W=v.trace(axis1=1,axis2=2)/n*EV; Wm=W-win; T=-win.mean()/(6*K); Vm=B.prod(1)*0.602214076/n; P=(Wm+3*K*T)/(3*Vm)*1000; rho=18.01528/Vm
        print(kind[:32],q,p[-9:-1],len(e),'waters',n,'T %.0f rho %.4f sd %.4f P %.0f +- %.0f MPa E %.3f'%(T,rho.mean(),rho.std(),P.mean(),P.std()/np.sqrt(len(e)),e.mean()/n*EV))
