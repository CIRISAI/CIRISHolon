# temperature and pressure of each published set, from its own forces: inside a molecule the sum of place times force is -6 kT, of the molecules' middles -3 kT + 3 PV
import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); from sets import *
K=0.0083144626; M=np.array([15.9949146196,1.00782503223,1.00782503223]); EV=96.48533212
def frame(kind):
    names,t=sets(kind); n=len(t)//3; out=[]
    for p in names:
        b,c,e,f,v=[ld(p+k+'.npy.bz2').astype(float) for k in ('box','coord','energy','force','virial')]; B=b.reshape(-1,3,3).diagonal(axis1=1,axis2=2); r=c.reshape(len(e),-1,3,3); f=f.reshape(len(e),-1,3,3); r=r-B[:,None,None]*np.round((r-r[:,:,:1])/B[:,None,None])
        g=D+p+'test_idx.dat.bz2'; i=np.array([float(x) for x in bz2.open(g).read().split()]).astype(int) if os.path.exists(g) else np.arange(len(e)); out.append((p,i,B,r,e.ravel(),f,v.reshape(-1,3,3)))
    return out
if __name__=='__main__':
    for kind in sys.argv[1:]:
        for p,i,B,r,e,f,v in frame(kind):
            k=i>=30 if len(e)>50 else i>=0; n=r.shape[1]; R=np.einsum('a,fnac->fnc',M/M.sum(),r); win=((r-R[:,:,None])*f).sum((2,3)).mean(1)*EV; W=v.trace(axis1=1,axis2=2)/n*EV; Wm=W-win; T=-win[k].mean()/(6*K); dT=win[k].std()/np.sqrt(k.sum())/(6*K); Vm=B.prod(1)*0.602214076/n; P=(Wm[k].mean()+3*K*T)/(3*Vm[k].mean())*1000; dP=Wm[k].std()/np.sqrt(k.sum())/(3*Vm[k].mean())*1000; rho=18.01528/Vm
            print(p[5:-1],k.sum(),'T %.1f +- %.1f K, P %.0f +- %.0f MPa, rho %.4f +- %.4f, E %.3f'%(T,dT,P,dP,rho[k].mean(),rho[k].std()/np.sqrt(k.sum()),e[k].mean()/n*EV))
