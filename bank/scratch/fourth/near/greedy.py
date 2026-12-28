# the smallest set of products: one added at a time by what it saves on sets held out; beside it what the crowds say, unseen
import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *
def grams(d,C,use,sig=SIG):
    G=np.zeros((d.K,len(C),len(C)));H=np.zeros((d.K,len(C)));Y=np.zeros(d.K)
    for k in use:
        g=W/sig[k]
        for t in range(d.K): m=d.f[k]==t; A=(d.X[k][m][:,:,C]*g[None,:,None]).reshape(-1,len(C)); y=(d.r[k][m]*g).ravel(); G[t]+=A.T@A; H[t]+=A.T@y; Y[t]+=y@y
    return G,H,Y
def cv(G,H,Y,S,lam):
    Gt=G.sum(0);Ht=H.sum(0); sse=0; n=len(S); L=lam*np.eye(n)
    for t in range(len(G)): a=Gt[np.ix_(S,S)]-G[t][np.ix_(S,S)]; c=np.linalg.solve(a+L,Ht[S]-H[t][S]); sse+=Y[t]-2*c@H[t][S]+c@G[t][np.ix_(S,S)]@c
    return sse
def greedy(d,C,use,most=int(sys.argv[4]) if len(sys.argv)>4 else 24,lam=1.0,start=(),say=True,shows=(4,6,8,10,12,14,16,20,24,30,36)):
    G,H,Y=grams(d,C,use); s=np.sqrt(np.diagonal(G.sum(0)))/np.sqrt(sum(2*len(d.Y[k]) for k in use)); G=G/s[None,:,None]/s[None,None,:]; H=H/s[None]; S=[C.index(i) for i in start]; e=cv(G,H,Y,S,lam) if S else Y.sum(); n=2*len(d.Y[4])
    if say: print('start',round(Y.sum()/n,4))
    while len(S)<most:
        T=[(cv(G,H,Y,S+[j],lam),j) for j in range(len(C)) if j not in S]; b=min(T); 
        if b[0]>e-6: break
        S.append(b[1]); 
        # drop one that no longer pays
        if len(S)>3:
            R=[(cv(G,H,Y,[x for x in S if x!=j],lam),j) for j in S[:-1]]; r=min(R)
            if r[0]<b[0]+2 and r[0]<e: S.remove(r[1]); print('     dropped',d.nm[C[r[1]]]); b=(r[0],b[1])
        e=b[0]; print('%2d %-28s held out %.4f of the start'%(len(S),d.nm[C[b[1]]],e/Y.sum()))
        if len(S) in shows: d.go('the first %d'%len(S),[C[j] for j in S],use,lam)
    return [C[j] for j in S]
if __name__=='__main__':
    tag=sys.argv[1]; use=tuple(int(x) for x in sys.argv[2].split(',')); d=Data(tag); C=d.pick('touch','selfs','bonds','cubic') if len(sys.argv)<4 else d.pick(*sys.argv[3].split('+')); print(tag,len(C),'candidates'); S=greedy(d,C,use); print([d.nm[i] for i in S])
