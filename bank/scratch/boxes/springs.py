# the published model's own springs, from its forces alone: in a classical walk the mean square of a force is kT times the mean spring; net force on a molecule along its own axes, torque about them
import sys,json,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
law=L.Law(D0+'rigid.json'); m=M/M.sum(); T0={4:250,5:300,10:200,11:150,0:250,1:150,2:200,3:300,6:250,7:200,8:150,9:300}
kind=sys.argv[1]; F=frame(kind); print(kind); KT=0.0083144626
W=np.array([0.0302,0.1447,0.0883,0.1062]); IN=np.array([18.0106,0.6139,1.7750,1.1546])
def spring(T=240.0):   # the kernel's springs that its widths at 240 K stand for, kJ/mol/A2 and /rad2
    k=KT; h2=2*16.857629*0.01196266; out=[]
    for s,i in zip(W,IN):
        # s2 = (kT/K)(f coth f - 1), f = hbar w/2kT, w2 = K/I ; hbar2/(I) in kJ/mol/A2 units: hbar2 = 0.0403236 (kJ/mol)^2 ps2 -> with amu A2 = 0.01 kJ/mol ps2
        hb2=0.0635078**2; lo,hi=1.0,1e5
        def g(K): f=(hb2*K/(i*0.01))**.5/(2*k*T); return k*T/K*(f/np.tanh(f)-1)
        for _ in range(100):
            K=(lo*hi)**.5
            # g rises then falls? it is monotone falling at large K and flat at small
            if g(K)>s*s: hi=K
            else: lo=K
        out.append(K)
    return np.array(out)
if __name__=='__main__':
    print('axis order: x along H-H, y out of the plane, z the bisector (as axes() gives them)')
    for q in sorted(range(len(F)),key=lambda q:(T0.get(q,298),q)):
        p,idx,B,r,e,f,v=F[q]; k=idx>=30 if len(e)>50 else idx>=0; T=T0.get(q,298) if 'Ih' in kind else 298.0; n=r.shape[1]; S=[]; C=[]
        for i in np.where(k)[0]:
            X=r[i]; G=f[i]*EV; R=np.einsum('a,nac->nc',m,X); ax=L.axes(L.rigid(X/L.B0,law),law); net=G.sum(1); tor=np.cross(X-R[:,None],G).sum(1); S.append(np.concatenate([[(net**2).sum(1).mean()/3],((np.einsum('na,nca->nc',tor,ax) if False else np.einsum('nc,nac->na',tor,ax))**2).mean(0)]))
        S=np.array(S)/(KT*T); rho=18.01528/(B[k].prod(1)*0.602214076/n); mean=S.mean(0); er=S.std(0)/np.sqrt(len(S))
        print('set %3d %3d K  rho %.4f  travel %8.1f +- %5.1f kJ/mol/A2   turns %s +- %s kJ/mol/rad2'%(q,T,rho.mean(),mean[0],er[0],np.round(mean[1:],1),np.round(er[1:],1)),flush=True)
