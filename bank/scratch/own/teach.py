# can S4m's columns say the field's parts? taught on many triples of law 7's map, tested on others and on the solved triples' places
import sys,json,time,numpy as np; ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownform.py').read().split("\nif __name__")[0]); from scipy.linalg import cho_factor,cho_solve
g_={'__name__':'x'}; exec(open(D+'parts.py').read().split("\nif __name__")[0],g_)
tar=lambda q:np.stack([(q[:,0]+q[:,1])/2,q[:,2],(q[:,3]+q[:,4])/2,q[:,5],(q[:,0]-q[:,1])/2,(q[:,3]-q[:,4])/2],1); near=lambda C,R,a=1.0:C[:,0]*np.exp(-(R[:,:1]-5.3)/a)+C[:,1]*np.exp(-(R[:,1:]-5.3)/a)
def shells(x): d=np.sort(np.stack([np.linalg.norm(x[:,a,0]-x[:,b,0],axis=1) for a,b in ((0,1),(0,2),(1,2))],1),1)*B0; return np.repeat(np.digitize(d[:,1],[2.9,3.2,3.6,4.0,4.6,5.6]),3)
def features(names):
    o=g_['feats'](names); return {k:np.stack([tar(F[:,0]),tar(F[:,1]),tar(F[:,2]),tar(near(C,R))],1) for k,(F,C,R) in o.items()}   # n,4 features,6 targets
SIZE=np.array([2.52,1.50,0.67,0.353,0.275,0.188,0.086])/KJ
def teach(Z,Yf,sh,ridge):    # primal: Z rows by columns (one parity), Yf rows by right sides; weights one over the shell's size of a solved own pull
    w=1/SIZE[sh]; A=Z.astype(np.float64)*w[:,None]; s=np.sqrt((A**2).mean(0)); s[s==0]=1; A/=s; G=A.T@A; G[np.diag_indices(len(G))]+=ridge*len(A); return cho_solve(cho_factor(G,overwrite_a=True,check_finite=False),A.T@(Yf*w[:,None]),check_finite=False)/s[:,None]
if __name__=='__main__':
    t0=time.time(); nm=ARG[0]; P=json.load(open(D+nm+'.json')); Z=np.fromfile(D+nm+'.f32',np.float32).reshape(-1,E+O); x=np.array([p['x'] for p in P]).reshape(-1,3,3,3); sh=shells(x); import os
    Y4=np.load(D+nm+'_feat.npy') if os.path.exists(D+nm+'_feat.npy') else features([nm])[nm]; np.save(D+nm+'_feat.npy',Y4); print(nm,len(P),'triples; rows a shell',np.bincount(sh,minlength=7),'%.0f s'%(time.time()-t0),flush=True)
    te=np.repeat(np.arange(len(P))%6==0,3); names=('own','first','rest','near'); n4=lambda p:Y4[:,:,p].reshape(len(Y4),-1)
    for ridge in [float(v) for v in ARG[1:]]:
        Be=teach(Z[~te][:,:E],n4(slice(0,4))[~te],sh[~te],ridge); Bo=teach(Z[~te][:,E:],n4(slice(4,6))[~te],sh[~te],ridge); Fe=(Z[te][:,:E]@Be).reshape(-1,4,4); Fo=(Z[te][:,E:]@Bo).reshape(-1,4,2); F=np.concatenate([Fe,Fo],2); d=Y4[te]-F; T=Y4[te]; st=sh[te]
        for q in range(4):
            r=lambda A,c:[np.sqrt((A[st==k][:,q,c]**2).mean())*KJ for k in range(7)]; print('ridge %g %-6s left/size a shell: arms sum %s | angle %s | arms diff %s   %.0f s'%(ridge,names[q],*(' '.join('%.3f/%.2f'%z for z in zip(r(d,c),r(T,c))) for c in (0,1,4)),time.time()-t0),flush=True)
