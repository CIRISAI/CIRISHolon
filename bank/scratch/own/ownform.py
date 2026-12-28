# the own pull of three waters formed as S4m forms it (weighed rows, a ridge in its dual form, ten folds of whole triples), on any rows; and what the fresh triples say of a form through the arms' level
# usage: ownform.py old | ownform.py read NEW...
import json,sys,time,numpy as np
from scipy.linalg import cho_factor,cho_solve
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; KJ=2625.499639479163; E,O=2969,1195; N=E+O+6; B0=0.529177210903; NAMES=['arms slope sum','angle slope','arms curve sum','angle curve','arms slope diff','arms curve diff']
def load(name):
    T=json.load(open(D+name+'.json')); F=np.fromfile(D+name+'.f64').reshape(-1,N); x=np.array([t['x'] for t in T]).reshape(-1,3,3,3); d=np.sort(np.stack([np.linalg.norm(x[:,a,0]-x[:,b,0],axis=1) for a,b in ((0,1),(0,2),(1,2))],1),1)*B0; sh=np.digitize(d[:,1],[2.9,3.2,3.6,4.0,4.6,5.6]); return T,F[:,:E+O],F[:,E+O:],np.repeat(sh,3),d
def side(t): return slice(0,E) if t<4 else slice(E,E+O)
def form(X,Y,sh,grp,ridges=(1e-3,3e-3,1e-2,3e-2,0.1,0.3,1.0),folds=10,out=True):
    n=len(X); numbers=np.zeros((6,E+O)); left=np.zeros((n,6)); best=[]; info=[]
    for ts in ((0,1,2,3),(4,5)):
        s=side(ts[0]); size=np.array([[np.sqrt((Y[sh==k,t]**2).mean()) if (sh==k).any() else 0 for k in range(7)] for t in ts]); one=np.where(size[0]>0,size[0],1); w=1/one[sh]; Z=X[:,s]*w[:,None]; sc=np.sqrt((Z**2).mean(0)); sc[sc==0]=1; Z=Z/sc; K=Z@Z.T; f=grp%folds; L=np.zeros((len(ridges),n,len(ts))); y=Y[:,ts]*w[:,None]
        if out:
            for k in range(folds):
                a,b=np.where(f!=k)[0],np.where(f==k)[0]; A0=K[np.ix_(a,a)]
                for q,r in enumerate(ridges):
                    A=A0.copy(); A[np.diag_indices(len(a))]+=r*len(a); al=cho_solve(cho_factor(A,lower=True,overwrite_a=True,check_finite=False),y[a],check_finite=False); L[q][b]=Y[np.ix_(b,ts)]-(K[np.ix_(b,a)]@al)/w[b][:,None]
        for c,t in enumerate(ts):
            by=np.array([[np.sqrt((L[q][sh==k,c]**2).mean()) if (sh==k).any() else 0 for k in range(7)] for q in range(len(ridges))]); q=int(np.argmin(np.sqrt(((by/one)**2).sum(1)))) if out else 2; A=K.copy(); A[np.diag_indices(n)]+=ridges[q]*n; al=cho_solve(cho_factor(A,lower=True,overwrite_a=True,check_finite=False),y[:,c],check_finite=False); numbers[t,s]=(al@Z)/sc; left[:,t]=L[q][:,c]; info.append((t,ridges[q],size[c]*KJ,by[q]*KJ))
    return numbers,left,sorted(info,key=lambda v:v[0])
def tellform(info):
    for t,r,a,b in info: print('  %-16s ridge %-6g size %s | left out %s'%(NAMES[t],r,' '.join('%.3f'%x for x in a),' '.join('%.3f'%x for x in b)))
def by(numbers,X): return np.stack([X[:,side(t)]@numbers[t,side(t)] for t in range(6)],1)
def pull(y): return np.stack([y[:,0]+y[:,4],y[:,0]-y[:,4],y[:,1],y[:,2]+y[:,5],y[:,2]-y[:,5],y[:,3]],1)   # g0 g1 g2 c0 c1 c2
def s4m():
    import struct; b=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/s4m_runs/record4m.bin','rb').read(); v=np.frombuffer(b[:len(b)//8*8]); n=np.zeros((6,E+O)); 
    for t in range(6): a=2424+E*t if t<4 else 2424+4*E+O*(t-4); n[t,side(t)]=v[a:a+(E if t<4 else O)]
    return n
if __name__=='__main__' and sys.argv[1]=='old':
    T,X,Y,sh,d=load('old'); g=np.repeat([t['group'] for t in T],3); t0=time.time(); n,l,info=form(X,Y,sh,g); tellform(info); z=s4m(); print('numbers beside the record: the largest difference over the largest number',np.abs(n-z).max()/np.abs(z).max(),'%.0f s'%(time.time()-t0))
