# the own pull formed with the drawn sums held: rows that say what each phase's drawn sum of the level (and its slope) is, beside the triples' own rows; tested by folds of whole draws
# usage: sumform.py [NEW] ; writes numbers_sum.npy
import sys,json,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownread.py').read().split("\nif __name__")[0])
from scipy.linalg import cho_factor,cho_solve
t0=time.time(); T0,X0,Y0,sh0,_=load('old'); T1,X1,Y1,sh1,_=load(sys.argv[1] if len(sys.argv)>1 else 'new'); DR=draws(); IX=json.load(open(D+'index.json'))
# D of a row in the six targets: the level's change is sum over waters w of D_w . pull(y_w): pull = [y0+y4, y0-y4, y1, y2+y5, y2-y5, y3]
def lin(dw): d=np.array(dw,float); return np.array([d[0]+d[1],d[2],d[3]+d[4],d[5],d[0]-d[1],d[3]-d[4]])
pos={(IX[t['i']][0],IX[t['i']][1]):k for k,t in enumerate(T1)}
draw=sorted({i for i,q in pos if (i,1-q) in pos}); ph=np.array([0 if i<1000 else 1 for i in draw])
# per draw: weights over rows and targets of the mean and of the slope
W=np.zeros((len(draw),2,len(X1),6))
for a,i in enumerate(draw):
    r=DR[i]
    for q in (0,1):
        k=pos[(i,q)]
        for w in range(3):
            if r['D'][q][w] is None: continue
            v=lin(r['D'][q][w])*KJ/r['chance']; W[a,0,3*k+w]+=v/2; W[a,1,3*k+w]+=v*(1 if q else -1)/0.09
def through2(F):   # F: rows x 6 targets; per draw mean and slope
    return np.einsum('aqrt,rt->aq',W,F)
def tellsum(nm,F):
    z=through2(F)
    for p in (0,1):
        m=ph==p; n=m.sum(); print('   %-26s %-6s %3d draws: %.3f +- %.3f, slope %.2f +- %.2f'%(nm,('ice','liquid')[p],n,z[m,0].mean(),z[m,0].std(ddof=1)/n**.5,z[m,1].mean(),z[m,1].std(ddof=1)/n**.5))
# joint form of the four even targets and the two odd ones: a prior K a parity (ridge kernel), rows of six targets, and sum rows that mix all six; Bayesian linear: y = Z b + e, e ~ size*left, b ~ prior
g0=np.repeat([t['group'] for t in T0],3); g1=np.repeat([1000+IX[t['i']][0] for t in T1],3); X=np.concatenate([X0,X1]); Y=np.concatenate([Y0,Y1]); sh=np.concatenate([sh0,sh1]); g=np.concatenate([g0,g1]); _,g=np.unique(g,return_inverse=True); n=len(X); n0=len(X0)
rng=np.random.default_rng(5); perm=rng.permutation(g.max()+1); f=perm[g]%10
RID=dict(zip(range(6),(0.01,0.01,0.03,0.1,0.03,0.01))); Ks=[]; Ws=[]
for ts in ((0,1,2,3),(4,5)):
    s=side(ts[0]); size=np.array([np.sqrt((Y[sh==k,ts[0]]**2).mean()) for k in range(7)]); w=1/size[sh]; Z=X[:,s]*w[:,None]; sc=np.sqrt((Z**2).mean(0)); sc[sc==0]=1; Z=Z/sc; Ks.append((Z@Z.T).astype(np.float64)); Ws.append(w)
par=lambda t:0 if t<4 else 1
def solve(tr,sumdraws=None,scale=1.0):
    # plain part: dual coefficients a target
    A=[]; al=np.zeros((len(tr),6))
    for t in range(6):
        K=Ks[par(t)][np.ix_(tr,tr)].copy(); K[np.diag_indices(len(tr))]+=RID[t]*len(tr); c=cho_factor(K,lower=True,overwrite_a=True,check_finite=False); A.append(c); al[:,t]=cho_solve(c,Y[tr,t]*Ws[par(t)][tr],check_finite=False)
    return A,al
def predict(te,tr,al): return np.stack([(Ks[par(t)][np.ix_(te,tr)]@al[:,t])/Ws[par(t)][te] for t in range(6)],1)
if __name__=='__main__':
    tellsum('S4m missed',Y1-by(s4m(),X1)); left=np.zeros((n,6))
    for k in range(10):
        tr,te=np.where(f!=k)[0],np.where(f==k)[0]; A,al=solve(tr); left[te]=Y[te]-predict(te,tr,al)
    tellsum('formed anew, left out',left[n0:]); np.save(D+'left_plain.npy',left); print('%.0f s'%(time.time()-t0),flush=True)
    # what of the miss is a share of the form itself? the left-out regressed on the formed, the draws' sums
    F=Y-left; zF,zL=through2(F[n0:]),through2(left[n0:])
    for p in (0,1):
        m=ph==p
        for q,nm in ((0,'mean'),(1,'slope')): x,y=zF[m,q],zL[m,q]; b=(x*y).sum()/(x*x).sum(); print('   %s %s: left over formed %.3f +- %.3f'%(('ice','liquid')[p],nm,b,np.sqrt(((y-b*x)**2).sum()/(m.sum()-1)/(x*x).sum())))
