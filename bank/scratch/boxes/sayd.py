# the push and the density that a change of the law makes, from four boxes: python sayd.py kind from_ps     A(new) - A(old) = <dU> - var(dU)/2kT at each height
import sys, json, math, os, numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; kT=8.314462618e-3*300; N=600; side=24.0; NA=0.602214076
B=[('b33.0',33.0),('b32.0',32.0),('b31.0',31.0),('b30.1',30.1)]
def blocks(x,n=5): k=len(x)//n; return x[:k*n].reshape(k,n,*x.shape[1:]).mean(1) if k>1 else x
def slope(hs,ys,es):
    w=1/np.maximum(es,1e-9)**2; W=w.sum(); hb=(w*hs).sum()/W; yb=(w*ys).sum()/W; s=(w*(hs-hb)*(ys-yb)).sum()/(w*(hs-hb)**2).sum(); return s,1/math.sqrt((w*(hs-hb)**2).sum())
RHO={'b33.0':1.0557,'b32.0':1.0551,'b31.0':1.0608,'b30.1':1.0672}
def told(name,data):
    """data: {box: per frame energies, kJ/mol a molecule}"""
    hs=[];m=[];e=[]
    for b,h in B:
        if b not in data: continue
        x=np.array(data[b]); y=blocks(x); v=x.var()*N; hs.append(h); m.append(x.mean()-v/(2*kT)); e.append(y.std(ddof=1)/math.sqrt(len(y)))
    x=np.log([RHO[b] for b,h in B if b in data]); hs,m,e=map(np.array,(hs,m,e)); s,se=slope(x,m,e)
    P=58.6*s; Pe=58.6*se      # P = (rho/M) dA/dln(rho)
    print(f'{name:38s} '+' '.join(f'{a:+.3f}±{c:.3f}' for a,c in zip(m,e))+f'  push {P:+.1f} ± {Pe:.1f} MPa  so density {-P*0.45e-1:+.2f} ± {Pe*0.45e-1:.2f} %')
    return P,Pe
if __name__=='__main__':
    frm=float(sys.argv[2]) if len(sys.argv)>2 else 10
    if sys.argv[1]=='pairs':
        names=['base','every twin','six powers','degree 6','with OO','OO richer','degree 6 and both']; D={}
        for b,h in B:
            f=S+f'pd_{b}.npy'
            if os.path.exists(f): a=np.load(f); D[b]=a[a[:,0]>=frm]
        for b in D: a=D[b]; r=blocks(a[:,1:2]); print(b,len(a),'frames, middle %.4f ± %.4f g/cm3; neighbours to 3.3, 3.7, 4.2, 4.8 A a molecule (pairs):'%(a[:,1].mean(),r.std(ddof=1)/math.sqrt(len(r))),np.round(a[:,-4:].mean(0),3))
        k=len(names)
        for i in range(1,k): told(names[i]+' less base',{b:D[b][:,2+i]-D[b][:,2] for b in D})
        for i in range(3,k): told(names[i]+' less every twin',{b:D[b][:,2+i]-D[b][:,3] for b in D})
    else:
        J=json.load(open(sys.argv[1])); base=sys.argv[3]; skip=int(frm)
        for n in J:
            if n!=base: told(n,{b:np.array(J[n][b])[skip:,0]-np.array(J[base][b])[skip:len(J[n][b]),0] for b in J[n] if b in J[base]})
