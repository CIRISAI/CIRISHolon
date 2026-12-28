# the turning's and the travel's spring of a water of ice at rest, past its pairs and triples, by the three points' answer (x7) and by the law's own: second slopes of the whole crowd's energy
# usage: turn7.py RC count SHARE OF vol,vol,...   lengths bohr; kJ/mol a radian squared, kJ/mol an angstrom squared
import sys,json,numpy as np
RC,count,share,of=float(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); vols=[float(x) for x in sys.argv[5].split(',')]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x','rest',str(RC),str(count),str(share),str(of),sys.argv[5]]
exec(open(D+'past7.py').read().split("\nif __name__=='__main__':")[0])
M=np.array([15.99491462,1.00782503,1.00782503])
def tot(f,P):                       # the whole energy of each set of waters
    return f(P,axes(P.reshape(-1,3,3)).reshape(P.shape[:2]+(3,3))).sum(1)
def moved(X,ax,t=0.0,go=0.0):
    c=(M[:,None]*X).sum(0)/M.sum(); A=axes(X[None])[0].T     # columns or rows are the water's axes: rows here
    k=A[ax]; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); R=np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
    return (X-c)@R.T+c+go*k
def past3(f,X,W,I,J):               # the crowd's energy that turns with the central water X, less its pairs and its triples
    n=len(W); e2=tot(f,np.stack([np.broadcast_to(X,(n,3,3)),W],1)); e3=0.0
    for k in range(0,len(I),1500):
        a,b=I[k:k+1500],J[k:k+1500]; e3+=(tot(f,np.stack([np.broadcast_to(X,(len(a),3,3)),W[a],W[b]],1))-e2[a]-e2[b]-pw[f.__name__][a,b]).sum()
    return tot(f,np.concatenate([X[None],W])[None])[0]-e2.sum()-e3, e2.sum(), e3
if True:
    out=open(D+f'turn7_{RC:g}_{share}of{of}.jsonl','w'); Fv={v:get('rest',v) for v in vols}; r0,s0=Fv[vols[0]][0]
    mid=np.argsort(np.abs(r0[:,0,2]-np.median(r0[:,0,2])))[:60]; np.random.default_rng(9).shuffle(mid); mid=mid[:count][share::of]
    r1,s1=get('rest',1.0)[0]
    for w in mid:
        v0=r1[:,0]-r1[w,0]; v0[:,:2]-=s1*np.round(v0[:,:2]/s1); ids=np.where((np.linalg.norm(v0,axis=1)<RC)&(np.arange(len(r1))!=w))[0]
        for v in vols:
            r,s_=Fv[v][0]; dv=r[:,0]-r[w,0]; sh=np.zeros_like(dv); sh[:,:2]=-s_*np.round(dv[:,:2]/s_); X=r[w]-r[w,0]; W=r[ids]+sh[ids][:,None]-r[w,0]; I,J=np.triu_indices(len(W),1)
            pw={}
            for f in (three,lawans):
                m=np.zeros((len(W),len(W)))
                for k in range(0,len(I),4000): a,b=I[k:k+4000],J[k:k+4000]; m[a,b]=tot(f,np.stack([W[a],W[b]],1))
                pw[f.__name__]=m
            rec={'w':int(w),'vol':v,'n':len(ids)}
            for f in (three,lawans):
                z=np.array(past3(f,X,W,I,J)); row=[]
                for ax in range(3):
                    h=np.radians(12.0); row.append(((np.array(past3(f,moved(X,ax,h),W,I,J))+np.array(past3(f,moved(X,ax,-h),W,I,J))-2*z)/h**2).tolist())
                for ax in range(3):
                    g=0.1/B0; row.append(((np.array(past3(f,moved(X,ax,0.0,g),W,I,J))+np.array(past3(f,moved(X,ax,0.0,-g),W,I,J))-2*z)/0.1**2).tolist())
                rec[f.__name__]=row
            out.write(json.dumps(rec)+'\n'); out.flush()
            print(w,v,len(ids),*[f"{n}: past "+' '.join(f'{q[0]:.2f}' for q in rec[n])+' | triples '+' '.join(f'{q[2]:.1f}' for q in rec[n]) for n in ('three','lawans')],flush=True)
